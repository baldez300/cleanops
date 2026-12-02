import { useState } from 'react';
import { createDemoData, DEMO_DATE } from './data/demoData';
import { assignEmployee, formatTime, getIneligibility, markAbsent } from './domain/scheduling';
import type { Schedule, Visit } from './domain/types';
import { loadDemo, saveDemo } from './storage/demoStorage';

function initialData() {
  try { return loadDemo(window.localStorage); }
  catch { return { schedule: createDemoData(), warning: 'Paikallinen tallennus ei ole käytettävissä.' }; }
}

function statusLabel(visit: Visit) {
  return visit.employeeId ? 'Vahvistettu' : visit.needsReplacement ? 'Tarvitsee sijaisen' : 'Avoin';
}

export default function App() {
  const [initial] = useState(initialData);
  const [schedule, setSchedule] = useState(initial.schedule);
  const [warning, setWarning] = useState(initial.warning);
  const [selectedId, setSelectedId] = useState('visit-a');
  const [candidateId, setCandidateId] = useState('');
  const [absenceId, setAbsenceId] = useState('anna');
  const [showAbsenceConfirm, setShowAbsenceConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);

  const visits = schedule.visits.filter(visit => visit.date === DEMO_DATE).sort((first, second) => first.start - second.start);
  const selected = visits.find(visit => visit.id === selectedId) ?? visits[0];
  const confirmed = visits.filter(visit => visit.employeeId).length;
  const uncovered = visits.length - confirmed;
  const absentEmployees = schedule.absences.filter(absence => absence.date === DEMO_DATE);
  const absenceEmployee = schedule.employees.find(employee => employee.id === absenceId);
  const affectedCount = visits.filter(visit => visit.employeeId === absenceId).length;
  const candidates = selected ? schedule.employees.map(employee => ({ employee, reason: getIneligibility(schedule, selected, employee) })) : [];
  const eligibleCount = candidates.filter(candidate => !candidate.reason).length;
  const chosenCandidate = candidates.find(candidate => candidate.employee.id === candidateId);

  function commit(next: Schedule, message: string) {
    setSchedule(next);
    setError('');
    setNotice(message);
    try { setWarning(saveDemo(window.localStorage, next)); }
    catch { setWarning('Tallennus ei onnistunut. Muutokset ovat käytettävissä vain tämän istunnon ajan.'); }
  }

  function selectVisit(visitId: string) {
    setSelectedId(visitId);
    setCandidateId('');
    setError('');
  }

  function confirmAssignment() {
    if (!selected || !candidateId) return;
    const result = assignEmployee(schedule, selected.id, candidateId);
    if (!result.ok) { setError(result.error); return; }
    const name = schedule.employees.find(employee => employee.id === candidateId)?.name;
    commit(result.schedule, `${selected.customer}: ${name} vahvistettu käynnille.`);
    setCandidateId('');
  }

  function confirmAbsence() {
    const result = markAbsent(schedule, absenceId, DEMO_DATE);
    if (!result.ok) { setError(result.error); return; }
    commit(result.schedule, `${absenceEmployee?.name}: poissaolo merkitty. ${affectedCount} käyntiä tarvitsee sijaisen.`);
    setCandidateId('');
    setShowAbsenceConfirm(false);
  }

  return (
    <>
      <a className="skip-link" href="#main">Siirry sisältöön</a>
      <header className="topbar">
        <a className="brand" href="#main" aria-label="CleanOps, siirry sisältöön"><span className="brand-symbol" aria-hidden="true">c<span>o</span></span>CleanOps<span className="brand-divider" /> <span className="brand-caption">Työnjohdon työpöytä</span></a>
        <span className="demo-tag"><span aria-hidden="true" /> REKRYTOINTIDEMO</span>
      </header>

      <main id="main">
        <section className="page-heading">
          <div><p className="eyebrow">KOTISIIVOUS · PÄIVITTÄINEN TYÖNJOHTO</p><h1>Sujuva päivä alkaa tästä.</h1><p className="subtitle">Jaa käynnit ja hoida poissaolot. Yksi selkeä näkymä päivän tilanteeseen.</p></div>
          <div className="date-card"><span className="calendar-mark" aria-hidden="true">30</span><div><strong>Maanantai 30.11.2026</strong><span>Kiinteä esimerkkipäivä</span></div></div>
        </section>

        <section className="guide" aria-labelledby="guide-title">
          <div className="guide-intro"><span className="eyebrow">ALOITA TÄSTÄ</span><h2 id="guide-title">Kokeile itse.</h2><p>Vain kuvitteellisia tietoja. <br/>Ei yhteyksiä yritysjärjestelmiin.</p></div>
          <ol className="guide-steps">
            <li><span>1</span><div><strong>Jaa avoin käynti</strong><button className="text-button" onClick={() => { setOnlyOpen(false); selectVisit('visit-d'); }}>Avaa Demoasiakas D →</button></div></li>
            <li><span>2</span><div><strong>Merkitse Anna poissaolevaksi</strong><small>Kaksi käyntiä tarvitsee sijaisen.</small></div></li>
            <li><span>3</span><div><strong>Vahvista sijainen</strong><small>Kokeile myös iltakäyntiä E: ei vapaita tekijöitä.</small></div></li>
          </ol>
        </section>

        <div className="feedback" aria-live="polite" role="status">{notice || 'Valitse käynti nähdäksesi työntekijöiden saatavuuden.'}</div>
        {warning && <div className="alert" role="alert">{warning}</div>}
        {error && <div className="alert" role="alert">{error}</div>}

        <section className="metrics" aria-label="Päivän yhteenveto">
          <div className="metric"><span>Päivän käynnit</span><strong>{visits.length.toString().padStart(2, '0')}</strong><small>Kotisiivousta pääkaupunkiseudulla</small></div>
          <div className="metric"><span>Vahvistetut</span><strong className="green">{confirmed.toString().padStart(2, '0')}</strong><small>Työntekijä osoitettu käynnille</small></div>
          <div className="metric attention"><span>Vaatii toimenpiteitä</span><strong>{uncovered.toString().padStart(2, '0')}</strong><small>Avoimet ja sijaista tarvitsevat</small></div>
          <div className="metric"><span>Poissaolot</span><strong>{absentEmployees.length.toString().padStart(2, '0')}</strong><small>Koko esimerkkipäivän poissaolot</small></div>
        </section>

        <div className="workspace">
          <section className="panel visits-panel" aria-labelledby="visits-title">
            <div className="panel-heading"><div><p className="eyebrow">PÄIVÄN SUUNNITELMA</p><h2 id="visits-title">Siivouskäynnit</h2></div><span className="count">{visits.length}</span></div>
            <label className="filter"><input type="checkbox" checked={onlyOpen} onChange={event => setOnlyOpen(event.target.checked)} /> Näytä vain toimenpiteitä vaativat</label>
            <div className="visit-list">
              {visits.filter(visit => !onlyOpen || !visit.employeeId).map(visit => (
                <button className={`visit-card ${selected?.id === visit.id ? 'selected' : ''}`} key={visit.id} onClick={() => selectVisit(visit.id)} aria-pressed={selected?.id === visit.id} aria-label={`${visit.customer}, ${statusLabel(visit)}`}>
                  <span className="visit-top"><span className="time">{formatTime(visit.start)}<span>–{formatTime(visit.end)}</span></span><span className={`badge ${visit.employeeId ? 'confirmed' : visit.needsReplacement ? 'replacement' : 'open'}`}>{statusLabel(visit)}</span></span>
                  <span className="visit-customer">{visit.customer}<span aria-hidden="true">↗</span></span>
                  <span className="visit-bottom"><span>{visit.area} · Kotisiivous</span><span>{schedule.employees.find(employee => employee.id === visit.employeeId)?.name ?? 'Ei työntekijää'}</span></span>
                </button>
              ))}
              {onlyOpen && uncovered === 0 && <p className="empty">Kaikille käynneille on osoitettu työntekijä.</p>}
            </div>
          </section>

          <div className="right-column">
            {selected && <section className="panel assignment-panel" aria-labelledby="assignment-title">
              <div className="panel-heading"><div><p className="eyebrow">VALITTU KÄYNTI</p><h2 id="assignment-title">{selected.customer}</h2></div><span className={`badge ${selected.employeeId ? 'confirmed' : 'open'}`}>{statusLabel(selected)}</span></div>
              <p className="visit-detail">{selected.area} <span> / </span> {formatTime(selected.start)}–{formatTime(selected.end)} <span> / </span> {(selected.end - selected.start) / 60} h</p>
              <div className="current-assignment"><span>Nykyinen työntekijä</span><strong>{schedule.employees.find(employee => employee.id === selected.employeeId)?.name ?? 'Ei työntekijää'}</strong></div>
              <div className="candidate-heading"><h3>Valitse työntekijä</h3><span>{eligibleCount} ajallisesti käytettävissä</span></div>
              {eligibleCount === 0 && <div className="no-candidates"><strong>Ei ajallisesti käytettävissä olevia työntekijöitä.</strong><p>Käynti jää ratkaisematta. Työnjohdon tulee selvittää toinen ajankohta tai lisäresurssi.</p></div>}
              <fieldset className="candidates"><legend className="sr-only">Työntekijät käynnille {selected.customer}</legend>
                {candidates.map(({ employee, reason }) => <label key={employee.id} className={`candidate ${reason ? 'unavailable' : ''} ${candidateId === employee.id ? 'chosen' : ''}`}>
                  <input type="radio" name="employee" value={employee.id} disabled={Boolean(reason)} checked={candidateId === employee.id} onChange={() => setCandidateId(employee.id)} />
                  <span className="avatar" aria-hidden="true">{employee.name.slice(0, 1)}</span>
                  <span><strong>{employee.name}{selected.employeeId === employee.id ? ' · nykyinen' : ''}</strong><small>{reason ?? 'Ajallisesti käytettävissä'}</small></span>
                </label>)}
              </fieldset>
              <p className="scope-note">Saatavuus perustuu kellonaikoihin, poissaoloihin ja muihin käynteihin. Varmista matka-aika ja kohteen vaatimukset erikseen.</p>
              <button className="primary full" onClick={confirmAssignment} disabled={!chosenCandidate || Boolean(chosenCandidate.reason) || candidateId === selected.employeeId}>Vahvista työntekijä <span aria-hidden="true">→</span></button>
            </section>}

            <section className="panel absence-panel" aria-labelledby="absence-title">
              <p className="eyebrow">MUUTOS PÄIVÄÄN</p><h2 id="absence-title">Työntekijän poissaolo</h2>
              <p>Koko päivän poissaolo vapauttaa työntekijän kaikki tämän päivän käynnit sijaisen valintaa varten.</p>
              <label className="select-label" htmlFor="absence-employee">Työntekijä</label>
              <div className="absence-controls"><select id="absence-employee" value={absenceId} onChange={event => { setAbsenceId(event.target.value); setShowAbsenceConfirm(false); }}>
                {schedule.employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name}{absentEmployees.some(absence => absence.employeeId === employee.id) ? ' (poissa)' : ''}</option>)}
              </select><button className="secondary" disabled={absentEmployees.some(absence => absence.employeeId === absenceId)} onClick={() => setShowAbsenceConfirm(true)}>Merkitse poissaolevaksi</button></div>
              {showAbsenceConfirm && <div className="confirmation"><p><strong>{absenceEmployee?.name}</strong> merkitään poissaolevaksi 30.11.2026. {affectedCount} käyntiä siirtyy tilaan ”Tarvitsee sijaisen”.</p><div><button className="danger" onClick={confirmAbsence}>Vahvista poissaolo</button><button className="secondary" onClick={() => setShowAbsenceConfirm(false)}>Peruuta</button></div></div>}
            </section>
          </div>
        </div>

        <footer className="footer"><div><strong>Itsenäinen demo. Ei oikeita asiakastietoja.</strong><p>Muutokset tallentuvat vain tähän selaimeen. Yhden välilehden demo, ei tuotantojärjestelmä.</p></div><button className="secondary" onClick={() => setShowResetConfirm(true)}>Palauta demotiedot</button></footer>
        {showResetConfirm && <section className="confirmation reset-confirm" aria-label="Demotietojen palautuksen vahvistus"><p>Palautetaanko alkuperäiset esimerkkitiedot? Tämän selaimen demomuutokset poistuvat.</p><div><button className="danger" onClick={() => { commit(createDemoData(), 'Alkuperäiset demotiedot palautettu.'); setSelectedId('visit-a'); setCandidateId(''); setAbsenceId('anna'); setOnlyOpen(false); setShowAbsenceConfirm(false); setShowResetConfirm(false); }}>Vahvista palautus</button><button className="secondary" onClick={() => setShowResetConfirm(false)}>Peruuta</button></div></section>}
      </main>
    </>
  );
}
