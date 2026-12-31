import { useState, useEffect, useCallback } from 'react';
import type { User, Goal, MonthlyCheckin } from './types';
import { authApi, goalsApi, checkinsApi } from './api';
import { AuthForm } from './components/AuthForm';
import { Header } from './components/Header';
import { ProgressSummary } from './components/ProgressSummary';
import { GoalsList } from './components/GoalsList';
import { CheckinsList } from './components/CheckinsList';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // Check auth on mount
  useEffect(() => {
    authApi.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="container">Loading…</main>;
  if (!user) return <AuthForm onSuccess={setUser} />;
  return <Dashboard user={user} onLogout={async () => {
    await authApi.logout();
    setUser(null);
  }} />;
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const today = new Date();
  const current = today.getFullYear();
  const isDecember = today.getMonth() === 11;
  const [selectedYear, setYear] = useState<number | null>(null);
  const [history, setHistory] = useState<number[] | null>(null);
  const [historyError, setHistoryError] = useState(false);
  const planningOnly = current === 2026 && isDecember && !history?.includes(current);
  const year = selectedYear ?? (planningOnly ? current + 1 : current);
  const previousYears = (history ?? []).filter(y => y < current);

  const loadHistory = useCallback(() => {
    setHistoryError(false);
    goalsApi.years().then(setHistory).catch(() => setHistoryError(true));
  }, []);
  useEffect(loadHistory, [loadHistory]);

  function selectYear(nextYear: number) {
    if (year < current) loadHistory();
    setYear(nextYear);
  }

  if (current === 2026 && isDecember && !history && !historyError) {
    return <main className="container" role="status">Loading…</main>;
  }

  const classic = year < 2027;
  const yearPicker = (
    <div className="years" role="group" aria-label="Resolution year">
      {previousYears.length > 0 && (
        <select aria-label="Previous years" value={year < current ? year : ''}
          onChange={event => selectYear(Number(event.target.value))}>
          <option value="" disabled>History</option>
          {previousYears.map(y => <option key={y}>{y}</option>)}
        </select>
      )}
      {!planningOnly && (
        <button aria-pressed={year === current} onClick={() => selectYear(current)}>{current}</button>
      )}
      {isDecember && (
        <button aria-pressed={year === current + 1} onClick={() => selectYear(current + 1)}>{planningOnly ? '' : 'Plan '}{current + 1}</button>
      )}
    </div>
  );

  return (
    <div className={classic ? 'classic' : 'modern'}>
      <Header user={user} onLogout={onLogout} />
      <main>
        <div className="container overview">
          <div className="heading">
            <h1>Year overview</h1>
            {yearPicker}
          </div>
        </div>
        <div className="container tracker">
          {historyError && <p role="alert">Couldn’t load history. <button className="btn-secondary" onClick={loadHistory}>Retry</button></p>}
          <YearView key={year} year={year} classic={classic} />
        </div>
      </main>
    </div>
  );
}

function YearView({ year, classic }: { year: number; classic: boolean }) {
  const now = new Date();
  const month = year === now.getFullYear() ? now.getMonth() + 1 : year > now.getFullYear() ? 1 : 12;
  const [selectedMonth, setSelectedMonth] = useState(`${year}-${String(month).padStart(2, '0')}`);
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [checkins, setCheckins] = useState<MonthlyCheckin[]>([]);
  const [error, setError] = useState('');
  const [revision, refresh] = useState(0);
  const onUpdate = useCallback(() => refresh(v => v + 1), []);
  const handleGoalUpdated = useCallback((updatedGoal: Goal) => {
    setGoals((currentGoals) =>
      currentGoals?.map((goal) => goal.id === updatedGoal.id ? updatedGoal : goal) ?? null
    );
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([goalsApi.list(year), checkinsApi.list(selectedMonth)])
      .then(([items, entries]) => {
        if (!active) return;
        setGoals(items);
        setCheckins(entries);
        setError('');
      })
      .catch(() => {
        if (active) setError('Couldn’t load your tracker.');
      });
    return () => { active = false; };
  }, [year, selectedMonth, revision]);

  return (
    <>
      {error && <p role="alert">{error} <button className="btn-secondary" onClick={onUpdate}>Retry</button></p>}
      {goals === null && !error && <p role="status">Loading {year}…</p>}
      {goals && <>
          <ProgressSummary goals={goals} year={year} classic={classic} />
          <div className="grid-2">
            <GoalsList classic={classic} year={year} goals={goals} onUpdate={onUpdate} onGoalUpdated={handleGoalUpdated} />
            <CheckinsList classic={classic} key={selectedMonth} checkins={checkins} goals={goals}
              selectedMonth={selectedMonth} onMonthChange={value => {
                setCheckins([]);
                setSelectedMonth(value);
              }} onUpdate={onUpdate} />
          </div>
      </>}
    </>
  );
}

export default App;
