import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import App from './App';
import exam from './data/listeningReadingExam.json';
import { ListeningReadingExamPage } from './pages/ListeningReadingExamPage';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

it('opens the lesson from Lessons and supports its direct link and back button', async () => {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(screen.getAllByRole('button', { name: 'Lessons' })[0]);
  await user.click(screen.getByRole('button', { name: /^เตรียมสอบ ฟัง อ่าน,/ }));
  expect(screen.getByRole('heading', { name: 'เตรียมสอบ ฟัง อ่าน' })).toBeVisible();
  expect(window.location.search).toBe('?lesson=examPrep');
  view.unmount();
  render(<App />);
  expect(screen.getByRole('heading', { name: 'เตรียมสอบ ฟัง อ่าน' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Back to Lessons' }));
  expect(screen.getByRole('button', { name: /^เตรียมสอบ ฟัง อ่าน,/ })).toBeVisible();
  expect(window.location.search).toBe('');
});

it('grades unanswered, wrong and correct answers, hides stale results, and resets', async () => {
  const user = userEvent.setup();
  const { container } = render(<ListeningReadingExamPage />);
  await user.click(screen.getByRole('button', { name: 'ตรวจคำตอบทั้ง 30 ข้อ' }));
  expect(screen.getByRole('status')).toHaveTextContent('ได้ 0 / 30 คะแนน · ยังไม่ตอบ 30 ข้อ');
  const fieldsets = [...container.querySelectorAll('fieldset')];
  const first = fieldsets[0];
  await user.click(within(first).getByRole('radio', { name: '09.00' }));
  expect(screen.getByRole('status')).not.toHaveTextContent('คะแนน');
  await user.click(screen.getByRole('button', { name: 'ตรวจคำตอบทั้ง 30 ข้อ' }));
  expect(screen.getByRole('status')).toHaveTextContent('ได้ 0 / 30 คะแนน · ยังไม่ตอบ 29 ข้อ');
  const questions = exam.groups.flatMap(group => group.questions);
  fieldsets.forEach((fieldset, i) => {
    fireEvent.click(within(fieldset).getAllByRole('radio')[questions[i].correct]);
  });
  await user.click(screen.getByRole('button', { name: 'ตรวจคำตอบทั้ง 30 ข้อ' }));
  expect(screen.getByRole('status')).toHaveTextContent('ได้ 30 / 30 คะแนน · ยังไม่ตอบ 0 ข้อ');
  await user.click(screen.getByRole('button', { name: 'เริ่มใหม่' }));
  expect(screen.getAllByRole('radio').every(input => !(input as HTMLInputElement).checked)).toBe(true);
  expect(screen.getByRole('status')).not.toHaveTextContent('คะแนน');
});

it('uses all four existing audio files and pauses other recordings when one starts', () => {
  const { container } = render(<ListeningReadingExamPage />);
  const audios = [...container.querySelectorAll('audio')];
  expect(audios).toHaveLength(4);
  for (const audio of audios) {
    expect(existsSync(join(process.cwd(), 'public', audio.getAttribute('src')!))).toBe(true);
    vi.spyOn(audio, 'pause');
  }
  fireEvent.play(audios[1]);
  expect(audios[1].pause).not.toHaveBeenCalled();
  for (const audio of [audios[0], audios[2], audios[3]]) expect(audio.pause).toHaveBeenCalledOnce();
});

it('keeps Thai study material intact with the English app interface', async () => {
  localStorage.setItem('sisu:language:v1', 'en');
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getAllByRole('button', { name: 'Lessons' })[0]);
  await user.click(screen.getByRole('button', { name: /^Listening and reading exam prep \(Thai\),/ }));
  expect(screen.getByRole('heading', { name: 'เตรียมสอบ ฟัง อ่าน' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'ตรวจคำตอบทั้ง 30 ข้อ' })).toBeVisible();
});
