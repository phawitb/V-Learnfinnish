import { useRef, useState } from 'react';
import exam from '../data/listeningReadingExam.json';
import './ListeningReadingExamPage.css';

export function ListeningReadingExamPage() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const audioRefs = useRef<Array<HTMLAudioElement | null>>([]);
  const questions = exam.groups.flatMap(group => group.questions);
  const score = questions.filter(question => answers[question.id] === question.correct).length;
  const answered = questions.filter(question => answers[question.id] !== undefined).length;

  function reset() {
    setAnswers({});
    setChecked(false);
    audioRefs.current.forEach(audio => {
      if (audio) { audio.pause(); audio.currentTime = 0; }
    });
  }

  return <section className="page lesson-page exam-prep" lang="th">
    <header className="exam-prep-hero">
      <span className="kicker">FINNISH 1 · 10 DECEMBER 2026</span>
      <h1>เตรียมสอบ ฟัง อ่าน</h1>
      <p>ฟัง 20 ข้อ · อ่าน 10 ข้อ · เฉลยพร้อมคำอธิบายภาษาไทย</p>
      <p>ใช้เสียงเดิมของคอร์สและบทอ่านที่แต่งขึ้นเพื่อฝึก ไม่ใช่ข้อสอบจริง คำตอบไม่บันทึกเมื่อออกจากบทเรียนหรือรีเฟรชหน้า</p>
      <nav aria-label="หัวข้อเตรียมสอบ">
        <a href="#exam-review">สรุปก่อนสอบ</a>
        <a href="#exam-part-1">ฝึกฟัง</a>
        <a href="#exam-part-5">ฝึกอ่าน</a>
        <a href="#exam-results">ตรวจคะแนน</a>
      </nav>
    </header>
    <details className="exam-prep-review" id="exam-review">
      <summary>สรุปก่อนสอบ · คำศัพท์ เวลา ภาษาพูด และแผนทบทวน</summary>
      {/* Static course notes imported from our authored study guide; no user HTML. */}
      <div dangerouslySetInnerHTML={{ __html: exam.reviewHtml }} />
    </details>
    {exam.groups.map((group, groupIndex) => <article className="exam-prep-section" id={`exam-${group.id}`} key={group.id}>
      <h2>{group.title}</h2>
      <p className={group.kind === 'reading' ? 'exam-prep-reading' : undefined} lang={group.kind === 'reading' ? 'fi' : 'th'}>{group.body}</p>
      {group.audio && <audio
        aria-label={group.title}
        controls preload="none" src={group.audio}
        ref={audio => { audioRefs.current[groupIndex] = audio; }}
        onPlay={() => audioRefs.current.forEach((audio, index) => {
          if (index !== groupIndex) audio?.pause();
        })}
      />}
      {group.questions.map((question, index) => <fieldset key={question.id}>
        <legend><span>{groupIndex * 5 + index + 1}. </span><span lang="fi">{question.prompt}</span></legend>
        {question.options.map((option, optionIndex) => <label key={optionIndex}>
          <input type="radio" name={`exam-${question.id}`} value={optionIndex}
            checked={answers[question.id] === optionIndex}
            onChange={() => { setAnswers(previous => ({ ...previous, [question.id]: optionIndex })); setChecked(false); }} />
          <span lang="fi">{option}</span>
        </label>)}
        {checked && <p className={`exam-prep-feedback ${answers[question.id] === question.correct ? 'correct' : 'retry'}`}>
          <strong>{answers[question.id] === question.correct ? 'ถูกต้อง · ' : answers[question.id] === undefined ? 'ยังไม่ได้ตอบ · ' : 'ทบทวนอีกครั้ง · '}</strong>
          {question.explanation}
        </p>}
      </fieldset>)}
    </article>)}
    <section className="exam-prep-section" id="exam-results" aria-label="คะแนนแบบฝึก">
      <p>ตอบแล้ว {answered} / {questions.length} ข้อ</p>
      <div className="exam-prep-actions">
        <button type="button" onClick={() => setChecked(true)}>ตรวจคำตอบทั้ง 30 ข้อ</button>
        <button type="button" className="secondary" onClick={reset}>เริ่มใหม่</button>
      </div>
      <p role="status" aria-live="polite">{checked ? `ได้ ${score} / ${questions.length} คะแนน · ยังไม่ตอบ ${questions.length - answered} ข้อ` : 'เลือกคำตอบ แล้วกดตรวจเพื่อดูเฉลย'}</p>
      <p>คะแนนนี้ใช้หาเรื่องที่ต้องทบทวน ไม่ใช่เกณฑ์ผ่านของมหาวิทยาลัย</p>
    </section>
    <details className="exam-prep-review">
      <summary>แหล่งที่มาและขอบเขตสอบที่ตรวจสอบได้</summary>
      <div dangerouslySetInnerHTML={{ __html: exam.sourcesHtml }} />
    </details>
  </section>;
}
