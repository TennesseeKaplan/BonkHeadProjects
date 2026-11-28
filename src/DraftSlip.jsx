import React, { useEffect, useState } from 'react';
import { Button, Callout, Card, HTMLSelect, InputGroup } from '@blueprintjs/core';
import { createDraftLink, demoBooks, suggestMarkets } from './draft-slip.js';

export function DraftSlip({ roster, picks }) {
  const [book, setBook] = useState(demoBooks[0]);
  const [confirmed, setConfirmed] = useState({});
  const [copiedLink, setCopiedLink] = useState('');
  useEffect(() => {
    setConfirmed((previous) => {
      const valid = Object.entries(previous).filter(([member, choice]) => choice.text === picks[member]);
      return valid.length === Object.keys(previous).length ? previous : Object.fromEntries(valid);
    });
  }, [picks]);
  const ids = roster.map((_, index) => {
    const member = index + 1;
    const choice = confirmed[member];
    return choice?.text === picks[member] ? choice?.id : undefined;
  });
  const ready = ids.every(Boolean) && new Set(ids).size === ids.length;
  const link = ready ? createDraftLink(window.location.href, book, ids) : '';

  return (
    <Card className="draft-slip">
      <h2>Prepare a sample slip</h2>
      <p>Try Chiefs -3.5, Bills ML, Ravens over 48.5, Eagles ML, and Cowboys +2.5 in the five pick fields.</p>
      <label className="draft-book">Sportsbook
        <HTMLSelect options={demoBooks} value={book} onChange={(event) => {
          setBook(event.target.value);
          setConfirmed({});
          setCopiedLink('');
        }} />
      </label>
      <ul>
        {roster.map((name, index) => {
          const member = index + 1;
          const text = picks[member];
          const matches = text ? suggestMarkets(text) : [];
          return (
            <li key={name}>
              <strong>{name}</strong>
              <div>{text || 'Save a sample pick first.'}</div>
              {text && matches.length === 0 && <small>No sample market matches this pick.</small>}
              {matches.map(({ market, exact }) => (
                <Button key={market.id} outlined intent={ids[index] === market.id ? 'success' : 'none'}
                  aria-pressed={ids[index] === market.id}
                  text={`${ids[index] === market.id ? 'Confirmed' : exact ? 'Confirm' : 'Confirm alternative'} · ${market.event} · ${market.label}`}
                  onClick={() => {
                    setConfirmed((previous) => ({ ...previous, [member]: { text, id: market.id } }));
                    setCopiedLink('');
                  }} />
              ))}
            </li>
          );
        })}
      </ul>
      {ids.every(Boolean) && !ready && <Callout intent="warning">Choose five distinct selections.</Callout>}
      {link && <>
        <InputGroup readOnly value={link} aria-label="Sample draft link" onFocus={(event) => event.target.select()} />
        <div className="draft-actions">
          <a className="bp6-button bp6-intent-primary" href={link} target="_blank" rel="noopener noreferrer">
            Open sample slip
          </a>
          <Button text={copiedLink === link ? 'Copied' : 'Copy sample link'} onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopiedLink(link);
            } catch {
              setCopiedLink('');
            }
          }} />
        </div>
      </>}
    </Card>
  );
}

export function DraftPreview({ draft }) {
  return (
    <main>
      <Card className="draft-slip">
        {draft.invalid ? <h1>Invalid sample slip</h1> : <>
          <h1>{draft.book} sample slip</h1>
          <Callout intent="warning">Test data. This preview opens on the tracker and uses sample markets.</Callout>
          <ol>{draft.legs.map((leg) => <li key={leg.id}>{leg.event} · {leg.label}</li>)}</ol>
        </>}
      </Card>
    </main>
  );
}
