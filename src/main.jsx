import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Callout, Card, Icon, ProgressBar, Tab, Tabs, TextArea } from '@blueprintjs/core';
import 'modern-normalize/modern-normalize.css';
import '@blueprintjs/core/lib/css/blueprint.css';
import './styles.css';
import * as liveTracker from './tracker-api.js';
import { createTestTracker } from './test-tracker.js';

const roster = ['Jack', 'Danny', 'Carl', 'Chase', 'Kyle'];
const testMode = import.meta.env.VITE_TRACKER_TEST_ONLY === '1';
const api = testMode ? createTestTracker(roster.length) : liveTracker;
const day = 86400000;
const firstBozoAssignmentWeek = '2026-12-07';
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
});
const weekendLabel = (start) => {
  const monday = Date.parse(start);
  return dateFormat.formatRange(new Date(monday + 5 * day), new Date(monday + 6 * day));
};

function assigneeNames(weeks, weekKey, entry) {
  if (weekKey >= firstBozoAssignmentWeek) {
    const previousKey = new Date(Date.parse(weekKey) - 7 * day).toISOString().slice(0, 10);
    const previous = weeks[previousKey];
    if (previous?.finalized && previous.bozos.length) {
      return roster.filter((_, index) => previous.bozos.includes(index + 1)).join(' or ');
    }
  }
  return roster[entry.assigned - 1];
}

function BozoButton({ name, marked, disabled, onClick }) {
  return <Button className="bozo-button" large intent="danger" disabled={disabled}
    aria-label={`BOZO for ${name}`} aria-pressed={marked} onClick={onClick}
    text={marked ? '🤡 BOZO ✓' : '🤡 BOZO'} />;
}

function PickRow({ name, pick, marked, disabled, save, toggleBozo }) {
  const [draft, setDraft] = useState(null);
  const text = (draft ?? pick).trim();
  const changed = text !== pick;

  async function submit() {
    if (changed && await save(text)) setDraft(null);
  }

  return (
    <form className="pick-row" onSubmit={(event) => {
      event.preventDefault();
      void submit();
    }}>
      <div className="row-heading">
        <div className="person">
          <span className="avatar" aria-hidden="true">{name[0]}</span>
          <label htmlFor={`pick-${name}`}>{name}</label>
        </div>
        {toggleBozo && <BozoButton name={name} marked={marked} disabled={disabled} onClick={toggleBozo} />}
      </div>
      <div className="pick-input">
        <TextArea id={`pick-${name}`} fill rows={1} maxLength={2000}
          value={draft ?? pick} readOnly={disabled} placeholder="Enter a pick…"
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => { if (!text && !disabled) void submit(); }} />
        <Button type="submit" text={text ? 'Save' : 'Clear'} intent="primary"
          aria-label={`${text ? 'Save' : 'Clear'} ${name}’s pick`}
          disabled={!changed || disabled} />
      </div>
    </form>
  );
}

function History({ weeks }) {
  const entries = Object.entries(weeks).filter(([, entry]) => entry.finalized);
  if (!entries.length) return <Card className="empty">Past weekends will appear here.</Card>;
  return entries.map(([key, entry]) => (
    <Card key={key} className="history-card">
      <h2>Weekend {weekendLabel(key)}, {new Date(Date.parse(key) + 6 * day).getUTCFullYear()}</h2>
      <p>{assigneeNames(weeks, key, entry)} was putting in the Lay</p>
      <ul>{roster.map((name, index) => {
        const member = index + 1;
        const marked = entry.bozos.includes(member);
        return <li key={name}><strong>{name}</strong><span>{entry.picks[member] ?? 'No pick'}</span>
          {marked && <span className="history-bozo">🤡 BOZO</span>}
        </li>;
      })}</ul>
    </Card>
  ));
}

function Tracker() {
  const [weeks, setWeeks] = useState(null);
  const [tab, setTab] = useState('current');
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const latestRead = useRef(0);
  const [weekKey, entry] = Object.entries(weeks ?? {}).find(([, item]) => !item.finalized) ?? [];
  const count = Object.keys(entry?.picks ?? {}).length;
  const allPicksIn = count === roster.length;

  async function refresh() {
    const read = ++latestRead.current;
    try {
      const next = await api.loadWeeks();
      if (read === latestRead.current) {
        setWeeks(next);
        setLoadError(false);
      }
    } catch {
      if (read === latestRead.current) setLoadError(true);
    }
  }

  useEffect(() => {
    function sync() {
      if (!writing.current && document.visibilityState === 'visible') void refresh();
    }
    if (testMode) {
      void refresh();
      return;
    }
    sync();
    const timer = setInterval(sync, 5000);
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      latestRead.current++;
    };
  }, []);

  async function update(key, action, apply, message) {
    if (writing.current) return false;
    writing.current = true;
    latestRead.current++;
    setBusy(true);
    try {
      await action();
      if (apply) {
        setWeeks((current) => ({ ...current, [key]: apply(current[key]) }));
      } else {
        await refresh();
      }
      setNotice(message);
      return true;
    } catch {
      setNotice('Couldn’t save that change. Try again.');
      return false;
    } finally {
      setBusy(false);
      writing.current = false;
      void refresh();
    }
  }

  function toggleBozo(key, member, marked) {
    return update(key, () => api.setBozo(key, member, marked), (current) => ({
      ...current,
      bozos: marked ? [...new Set([...current.bozos, member])] : current.bozos.filter((id) => id !== member),
    }), marked ? `${roster[member - 1]} is a BOZO.` : 'BOZO mark removed.');
  }

  const current = entry && (
    <>
      <section className="feature" aria-label="Weekly assignment">
        <div>
          <span className="feature-label"><Icon icon="calendar" /> Weekend {weekendLabel(weekKey)}</span>
          <h2>{assigneeNames(weeks, weekKey, entry)} is putting in the Lay</h2>
        </div>
        <div className="deadline"><Icon icon="time" /><div>Pick deadline<strong>Sat · Noon ET</strong></div></div>
      </section>
      <section className="picks" aria-labelledby="picks-heading">
        <div className="picks-heading"><h2 id="picks-heading">Weekly picks</h2><span>{count} of {roster.length} in</span></div>
        <ProgressBar value={count / roster.length} stripes={false} animate={false} aria-label="Pick submissions" />
        {weeks && roster.map((name, index) => {
          const member = index + 1;
          const marked = entry.bozos.includes(member);
          return <PickRow key={weekKey + name} name={name} pick={entry.picks[member] ?? ''}
            marked={marked} disabled={busy} toggleBozo={allPicksIn ? () => toggleBozo(weekKey, member, !marked) : undefined}
            save={(text) => update(weekKey, () => api.savePick(weekKey, member, text), (current) => {
              const picks = { ...current.picks };
              if (text) picks[member] = text;
              else delete picks[member];
              return { ...current, picks };
            }, `${name}’s pick ${text ? 'saved' : 'cleared'}.`)} />;
        })}
        {allPicksIn && entry.bozos.length > 0 && (
          <div className="actions">
            <Button large intent="primary" text="Finalize week" disabled={busy}
              onClick={() => {
                void update(weekKey, () => api.finalizeWeek(weekKey), null, 'Weekend finalized. The next weekend is open.')
                  .then((saved) => { if (saved && testMode) setTab('history'); });
              }} />
          </div>
        )}
      </section>
    </>
  );

  return (
    <>
      <header className="masthead"><div className="masthead-inner">
        <span className="brand-icon"><Icon icon="th-list" size={22} /></span>
        <h1>Bozo Lay Tracker</h1>
      </div></header>
      <main>
        {testMode && <Callout className="test-banner" intent="warning" title="Test mode is on">
          Test picks and History are saved in this browser only.
        </Callout>}
        {loadError && <Callout intent="warning">{testMode
          ? 'Couldn’t load test data. Check that browser storage is available.'
          : 'Couldn’t refresh shared picks. Reconnecting automatically.'}</Callout>}
        {!weeks && !loadError && <p role="status">Loading picks…</p>}
        <Tabs id="tracker-navigation" selectedTabId={tab} onChange={setTab}>
          <Tab id="current" title="This week" panel={current} />
          <Tab id="history" title="History" panel={weeks &&
            <History weeks={weeks} />} />
        </Tabs>
        <footer role="status">{notice}</footer>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Tracker />);
