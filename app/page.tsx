"use client";

import { useMemo, useState } from 'react';
import { getUsers } from '../lib/data';

const timeOfDay = ['morning','afternoon','evening','night'] as const;
const dayType = ['weekday','weekend'] as const;
const season = ['spring','summer','autumn','winter'] as const;
const weather = ['sunny','cloudy','rainy','snowy','windy'] as const;
const locationOpts = ['home','cinema','travel','friend_home','work'] as const;
const companion = ['alone','partner','friends','family','colleagues'] as const;
const mood = ['happy','neutral','sad','stressed','relaxed'] as const;

type Option = string | undefined;

export default function Page() {
  const users = useMemo(() => getUsers(), []);
  const [userId, setUserId] = useState(users[0] ?? 'u1');
  const [ctx, setCtx] = useState<{[k: string]: Option}>({ timeOfDay: 'evening', dayType: 'weekday' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any[] | null>(null);

  const setField = (k: string, v: Option) => setCtx(prev => ({ ...prev, [k]: v || undefined }));

  async function onRecommend() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, targetContext: ctx, k: 5 })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ? JSON.stringify(json.error) : 'Request failed');
      setResults(json.recommendations);
    } catch (e: any) {
      setError(e?.message ?? 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  function Select({label, value, onChange, options}:{label:string; value:Option; onChange:(v:Option)=>void; options: readonly string[]}){
    return (
      <div>
        <label>{label}</label>
        <select value={value ?? ''} onChange={(e)=> onChange(e.target.value || undefined)}>
          <option value="">(none)</option>
          {options.map(o=> <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }

  return (
    <div>
      <fieldset>
        <legend>Inputs</legend>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label>User</label>
            <select value={userId} onChange={(e)=> setUserId(e.target.value)}>
              {users.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <Select label="timeOfDay" value={ctx.timeOfDay} onChange={(v)=> setField('timeOfDay', v)} options={timeOfDay} />
          <Select label="dayType" value={ctx.dayType} onChange={(v)=> setField('dayType', v)} options={dayType} />
          <Select label="season" value={ctx.season} onChange={(v)=> setField('season', v)} options={season} />
          <Select label="weather" value={ctx.weather} onChange={(v)=> setField('weather', v)} options={weather} />
          <Select label="location" value={ctx.location} onChange={(v)=> setField('location', v)} options={locationOpts} />
          <Select label="companion" value={ctx.companion} onChange={(v)=> setField('companion', v)} options={companion} />
          <Select label="mood" value={ctx.mood} onChange={(v)=> setField('mood', v)} options={mood} />
        </div>
        <div style={{ marginTop: 12 }}>
          <button onClick={onRecommend} disabled={loading}>{loading ? 'Computing?' : 'Recommend'}</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Habit Equation</legend>
        <div className="code">Habits = Context [ Behaviors ( Repetition + Positive Reinforcement ) ]</div>
        <p>We estimate repetition and positive reinforcement per user-item and transfer to the target context via compositional similarity of context attributes.</p>
      </fieldset>

      {error && <div style={{ color: 'crimson' }}>{error}</div>}

      {results && (
        <div>
          <h3>Top Recommendations</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Score</th>
                <th>Reason</th>
                <th>Transfer Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r:any) => (
                <tr key={r.itemId}>
                  <td>{r.itemId}</td>
                  <td className="score">{r.score.toFixed(3)}</td>
                  <td>{r.reason}</td>
                  <td>
                    {r.breakdown.transferredFromContexts.length === 0 ? (
                      <span className="badge">no transfer</span>
                    ) : (
                      <div>
                        {r.breakdown.transferredFromContexts.slice(0,3).map((c:any, idx:number) => (
                          <div key={idx}>
                            <span className="badge">sim {c.similarity.toFixed(2)}</span>
                            <span className="badge">+{c.contribution.toFixed(2)}</span>
                            {c.matchingAttributes.map((m:string) => <span key={m} className="badge">{m}</span>)}
                          </div>
                        ))}
                        {r.breakdown.transferredFromContexts.length > 3 && <span className="badge">?and more</span>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
