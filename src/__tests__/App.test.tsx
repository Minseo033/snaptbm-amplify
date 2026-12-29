import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { LOCALE_KEY } from '../lib/storage';

function renderInKorean(): void {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '한국어' }));
}

describe('SnapTBM App UI flow', () => {
  const writeTextMock = vi.fn<(_text: string) => Promise<void>>();

  beforeEach(() => {
    window.localStorage.clear();
    writeTextMock.mockReset();
    writeTextMock.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the home screen in English by default with title, drop zone, 3 sample scenes, and 6 task chips', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'One photo. A 10-second TBM.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take or choose photo' })).toBeInTheDocument();
    expect(screen.getByText('Third-floor exterior scaffold')).toBeInTheDocument();
    expect(screen.getByText('Basement electrical panel check')).toBeInTheDocument();
    expect(screen.getByText('Trench beside the sidewalk')).toBeInTheDocument();
    expect(screen.getByText('Work at height')).toBeInTheDocument();
    expect(screen.getByText('Confined space')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(LOCALE_KEY)).toBe('en');
  });

  it('defaults to EN and switches locale to 한국어 and back, persisting the choice', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'One photo. A 10-second TBM.' }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(LOCALE_KEY)).toBe('en');

    fireEvent.click(screen.getByRole('button', { name: '한국어' }));
    expect(
      screen.getByRole('heading', { level: 1, name: '사진 한 장, 10초 TBM' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '한국어' })).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(LOCALE_KEY)).toBe('ko');

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'One photo. A 10-second TBM.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(LOCALE_KEY)).toBe('en');
  });

  it('opens a sample report, toggles checklist progress, copies text, and saves to recent records', async () => {
    renderInKorean();

    fireEvent.click(screen.getByRole('button', { name: /3층 외벽 비계 작업/ }));

    // Verdict heading and score stamp
    expect(screen.getByRole('heading', { level: 2, name: '작업 중지' })).toBeInTheDocument();
    expect(screen.getByText('73')).toBeInTheDocument();
    // Hazards rendered
    expect(screen.getByText('외측 안전난간 없음')).toBeInTheDocument();
    expect(screen.getByText('안전대 걸고리 미체결')).toBeInTheDocument();

    // Checklist starts at 0/6 and updates when toggled
    expect(screen.getByText('0/6')).toBeInTheDocument();
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText('1/6')).toBeInTheDocument();

    // Copy brief and copy full worksheet call clipboard.writeText
    fireEvent.click(screen.getByRole('button', { name: '브리핑 복사' }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });
    expect(writeTextMock.mock.calls[0][0]).toContain('1. 3층 외벽 발판입니다.');

    // Click photo marker #2 and confirm corresponding hazard row becomes active
    const markerBtn = screen.getByRole('button', {
      name: '위험요인 2: 안전대 걸고리 미체결',
    });
    fireEvent.click(markerBtn);
    expect(markerBtn).toHaveAttribute('aria-pressed', 'true');
    const selectedRow = document.getElementById('hazard-sc-lanyard');
    expect(selectedRow).toHaveAttribute('aria-current', 'true');

    // Save record and verify it appears under 최근 TBM 일지 on Home
    const saveButtons = screen.getAllByRole('button', { name: '일지 저장' });
    fireEvent.click(saveButtons[0]);
    expect(screen.getByText('저장됨')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '← 다른 사진' }));
    expect(screen.getByText('최근 TBM 일지')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /^\d{4}\..*3층 외벽 비계 작업 · 작업 중지 73$/,
      }),
    ).toBeInTheDocument();

    // Deleting the saved record removes it from the list
    fireEvent.click(
      screen.getByRole('button', { name: /^기록 삭제:.*3층 외벽 비계 작업/ }),
    );
    expect(screen.queryByText('최근 TBM 일지')).not.toBeInTheDocument();
  });

  it('opens a task-type standard checklist without photo markup', () => {
    renderInKorean();

    fireEvent.click(screen.getByRole('button', { name: /화기작업/ }));

    expect(
      screen.getAllByText('화기작업 표준 체크리스트').length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('불티 비산 방지 조치 없음')).toBeInTheDocument();
    expect(screen.getAllByText('현장 확인').length).toBeGreaterThan(0);
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
  });

  it('shows a specific error when uploading an unsupported file type', () => {
    renderInKorean();

    const input = screen.getByLabelText('사진 찍기 / 선택');
    const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    fireEvent.change(input, { target: { files: [badFile] } });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('지원하지 않는 파일 형식');
  });

  it('shows inline demo task picker when uploading a valid photo and attaches photo to template report', async () => {
    renderInKorean();

    const input = screen.getByLabelText('사진 찍기 / 선택');
    const photo = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'site.jpg', {
      type: 'image/jpeg',
    });

    fireEvent.change(input, { target: { files: [photo] } });

    await waitFor(() => {
      expect(
        screen.getByText(/데모 엔진은 사진을 판독하지 않습니다/),
      ).toBeInTheDocument();
    });

    // Pick a task inside the inline demo upload panel
    const region = screen.getByRole('region', { name: '이 사진의 작업 유형을 고르세요' });
    const buttons = region.querySelectorAll('button.task-inline-btn');
    expect(buttons.length).toBe(6);
    fireEvent.click(buttons[0]);

    expect(screen.getByText('판독 표시 없음 · 표준 체크리스트')).toBeInTheDocument();
    expect(screen.getByAltText('첨부한 현장 사진')).toBeInTheDocument();
  });

  it('runs and stops the 10-second TBM countdown', () => {
    renderInKorean();
    fireEvent.click(screen.getByRole('button', { name: /인도 옆 터파기/ }));

    expect(screen.getByText('00:10')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '10초 시작' }));
    expect(screen.getByRole('button', { name: '멈춤' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '멈춤' }));
    expect(screen.getByRole('button', { name: '10초 시작' })).toBeInTheDocument();
  });

  it('links photo markers and finding rows bidirectionally', () => {
    renderInKorean();
    fireEvent.click(screen.getByRole('button', { name: /3층 외벽 비계 작업/ }));

    const marker2 = screen.getByRole('button', {
      name: '위험요인 2: 안전대 걸고리 미체결',
    });
    const marker4 = screen.getByRole('button', {
      name: '위험요인 4: 발판 끝 자재·공구 방치',
    });
    const row2 = document.getElementById('hazard-sc-lanyard');
    const row4 = document.getElementById('hazard-sc-materials');
    expect(row2).not.toBeNull();
    expect(row4).not.toBeNull();

    // Clicking a photo marker selects the matching finding row
    fireEvent.click(marker2);
    expect(marker2).toHaveAttribute('aria-pressed', 'true');
    expect(row2).toHaveAttribute('aria-current', 'true');

    // Reverse: clicking a finding row marks its corresponding photo marker selected
    fireEvent.click(row4!);
    expect(row4).toHaveAttribute('aria-current', 'true');
    expect(row2).not.toHaveAttribute('aria-current', 'true');
    expect(marker4).toHaveAttribute('aria-pressed', 'true');
    expect(marker2).toHaveAttribute('aria-pressed', 'false');
  });
});
