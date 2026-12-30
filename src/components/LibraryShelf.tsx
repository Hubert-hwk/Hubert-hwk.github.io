import { useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from '@/lib/i18n';

interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  status: 'reading' | 'finished' | 'wishlist';
  statusLabel: string;
  year: string;
  cover?: string;
  palette?: [string, string, string];
  pattern?: string;
  note?: string;
}

const FILTERS = [
  { key: 'all', zh: '全部', en: 'All' },
  { key: 'reading', zh: '在读', en: 'Reading' },
  { key: 'finished', zh: '读完', en: 'Finished' },
  { key: 'wishlist', zh: '想读', en: 'To Read' },
] as const;

const STATUS_EN: Record<Book['status'], string> = {
  reading: 'Reading',
  finished: 'Finished',
  wishlist: 'To Read',
};

function hashOffset(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) % 997;
  }
  return h;
}

function getSpineSize(book: Book, index: number): { width: number; height: number } {
  const h = hashOffset(book.id || book.title);
  const titleBonus = Math.min(18, Math.max(0, book.title.length - 4) * 1.4);
  const width = 44 + (h % 14) + (book.status === 'reading' ? 4 : 0);
  const height = 212 + ((h + index * 17) % 34) + Math.round(titleBonus);
  return { width, height };
}

function BookCover({ book }: { book: Book }) {
  if (book.cover) {
    return <img src={book.cover} alt={book.title} loading="lazy" />;
  }
  const [bg, accent, ink] = book.palette ?? ['#1e293b', '#cea35f', '#f8fafc'];

  let titleLines: string[];
  if (/\s/.test(book.title) && book.title.length > 8) {
    const words = book.title.split(/\s+/);
    const mid = Math.ceil(words.length / 2);
    titleLines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')].filter(Boolean);
  } else if (book.title.length > 8) {
    const mid = Math.ceil(book.title.length / 2);
    titleLines = [book.title.slice(0, mid), book.title.slice(mid)];
  } else {
    titleLines = [book.title];
  }

  return (
    <svg viewBox="0 0 240 360" aria-hidden="true">
      <rect width="240" height="360" fill={bg} />
      {book.pattern === 'strata' &&
        [215, 245, 275, 305].map((y, i) => (
          <path
            key={y}
            d={`M0,${y} Q120,${y - 22 + i * 8} 240,${y - 6} L240,360 L0,360 Z`}
            fill={accent}
            opacity={0.16 + i * 0.14}
          />
        ))}
      {book.pattern === 'grid' && (
        <>
          {[24, 52, 80, 108, 136, 164, 192, 220].map((x) => (
            <line key={x} x1={x} y1={185} x2={x} y2={336} stroke={accent} strokeOpacity={0.28} strokeWidth={1} />
          ))}
          {[185, 210, 235, 260, 285, 310, 335].map((y) => (
            <line key={y} x1={24} y1={y} x2={216} y2={y} stroke={accent} strokeOpacity={0.28} strokeWidth={1} />
          ))}
          <rect x={80} y={235} width={84} height={50} rx={6} fill={accent} opacity={0.85} />
        </>
      )}
      {book.pattern === 'loops' &&
        [34, 58, 82].map((r, i) => (
          <circle
            key={r}
            cx={138}
            cy={262}
            r={r}
            fill="none"
            stroke={accent}
            strokeWidth={i === 1 ? 3 : 1.5}
            strokeOpacity={0.85 - i * 0.22}
          />
        ))}
      {book.pattern === 'blocks' && (
        <>
          <rect x={28} y={205} width={112} height={42} rx={4} fill={accent} opacity={0.9} />
          <rect x={28} y={257} width={184} height={22} rx={4} fill={ink} opacity={0.22} />
          <rect x={28} y={289} width={146} height={22} rx={4} fill={ink} opacity={0.14} />
        </>
      )}
      {book.pattern === 'horizon' && (
        <>
          <circle cx={120} cy={248} r={44} fill={accent} opacity={0.72} />
          <rect x={0} y={256} width={240} height={104} fill={bg} opacity={0.85} />
          <line x1={24} y1={256} x2={216} y2={256} stroke={ink} strokeOpacity={0.5} strokeWidth={1.5} />
        </>
      )}
      {book.pattern === 'cards' && (
        <>
          <rect x={46} y={208} width={118} height={82} rx={8} fill={accent} opacity={0.35} transform="rotate(-6 105 249)" />
          <rect x={70} y={222} width={124} height={84} rx={8} fill={accent} opacity={0.85} transform="rotate(3 132 264)" />
        </>
      )}
      {book.pattern === 'orbit' && (
        <>
          <ellipse cx={120} cy={255} rx={84} ry={28} fill="none" stroke={accent} strokeWidth={1.8} transform="rotate(-18 120 255)" />
          <ellipse cx={120} cy={255} rx={84} ry={28} fill="none" stroke={ink} strokeOpacity={0.35} strokeWidth={1.2} transform="rotate(22 120 255)" />
          <circle cx={120} cy={255} r={10} fill={accent} />
        </>
      )}
      {(!book.pattern || book.pattern === 'minimal') && (
        <rect x={28} y={240} width={184} height={4} rx={2} fill={accent} />
      )}
      <text x={26} y={44} fill={ink} fillOpacity={0.68} fontSize={11} fontFamily='"Noto Sans SC", sans-serif'>
        {book.year}
      </text>
      {titleLines.map((line, idx) => (
        <text
          key={line}
          x={26}
          y={86 + idx * 30}
          fill={ink}
          fontSize={line.length > 9 ? 19 : 22}
          fontWeight={500}
          fontFamily='"Noto Serif SC", Georgia, serif'
        >
          {line}
        </text>
      ))}
      <text x={26} y={152} fill={ink} fillOpacity={0.75} fontSize={11.5} fontFamily='"Noto Sans SC", sans-serif'>
        {book.author}
      </text>
    </svg>
  );
}

export default function LibraryShelf() {
  const lang = useLang();
  const [books, setBooks] = useState<Book[]>([]);
  const [filter, setFilter] = useState<'all' | 'reading' | 'finished' | 'wishlist'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Book | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    fetch('/data/books.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : []))
      .then((json: Book[]) => {
        setBooks(json);
        const firstReading = json.find((b) => b.status === 'reading') ?? json[0];
        if (firstReading) setActiveId(firstReading.id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (e: MouseEvent) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  const visibleBooks = useMemo(
    () => (filter === 'all' ? books : books.filter((b) => b.status === filter)),
    [books, filter],
  );

  const activeBook = useMemo(() => {
    if (!visibleBooks.length) return null;
    return (
      visibleBooks.find((b) => b.id === activeId) ??
      visibleBooks.find((b) => b.status === 'reading') ??
      visibleBooks[0]
    );
  }, [visibleBooks, activeId]);

  const openDialog = (book: Book) => {
    setSelected(book);
    setActiveId(book.id);
    dialogRef.current?.showModal();
  };

  return (
    <>
      <div className="section-header">
        <div>
          <h2 id="library-heading">{lang === 'en' ? 'Bookshelf' : '书架'}</h2>
          <p className="section-header__desc">
            {lang === 'en'
              ? 'Spines lined up like a quiet library shelf. Hover to pull a book out, click to read my short note.'
              : '像图书馆一样竖着排成一列，划过哪本就抽出来看看，点击可翻开读书短评。'}
          </p>
        </div>
        <div className="book-filter" role="group" aria-label={lang === 'en' ? 'Filter by reading status' : '筛选阅读状态'}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={f.key === filter}
              onClick={() => setFilter(f.key)}
            >
              {lang === 'en' ? f.en : f.zh}
            </button>
          ))}
        </div>
      </div>

      <div className="bookshelf-stage">
        <div className="bookshelf-bay">
          <div className="bookshelf-row" role="list" aria-label="竖排实体书脊">
            {visibleBooks.map((book, idx) => {
              const { width, height } = getSpineSize(book, idx);
              const [bg, accent, ink] = book.palette ?? ['#2b3a42', '#d4a359', '#f8f4ea'];
              const isActive = activeBook?.id === book.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  role="listitem"
                  className={`book-spine${isActive ? ' is-pulled' : ''}${book.status === 'reading' ? ' is-reading' : ''}`}
                  style={
                    {
                      '--spine-w': `${width}px`,
                      '--spine-h': `${height}px`,
                      '--spine-bg': bg,
                      '--spine-accent': accent,
                      '--spine-ink': ink,
                    } as React.CSSProperties
                  }
                  aria-label={`《${book.title}》 ${book.author}（${book.statusLabel}）`}
                  onMouseEnter={() => setActiveId(book.id)}
                  onFocus={() => setActiveId(book.id)}
                  onClick={() => openDialog(book)}
                >
                  <span className="book-spine__band book-spine__band--top" aria-hidden="true" />
                  <span className="book-spine__title">{book.title}</span>
                  <span className="book-spine__meta">
                    <span className="book-spine__dot" aria-hidden="true" />
                    <span className="book-spine__year">{book.year.slice(2)}</span>
                  </span>
                  <span className="book-spine__band book-spine__band--bottom" aria-hidden="true" />
                </button>
              );
            })}
            <span className="bookend" aria-hidden="true" />
          </div>
          <div className="bookshelf-plank" aria-hidden="true" />
        </div>

        <aside className="bookshelf-spotlight" aria-live="polite">
          {activeBook ? (
            <>
              <button
                type="button"
                className="spotlight-cover"
                onClick={() => openDialog(activeBook)}
                aria-label={`放大查看《${activeBook.title}》`}
              >
                <div className="book-cover">
                  <BookCover book={activeBook} />
                </div>
              </button>
              <div className="spotlight-meta">
                <span className={`spotlight-status spotlight-status--${activeBook.status}`}>
                  {lang === 'en' ? STATUS_EN[activeBook.status] : activeBook.statusLabel} · {activeBook.year}
                </span>
                <h3 className="spotlight-title">{activeBook.title}</h3>
                <p className="spotlight-author">{activeBook.author}</p>
                <p className="spotlight-note">{activeBook.note ?? (lang === 'en' ? 'No note yet.' : '暂无短评。')}</p>
                <button type="button" className="spotlight-action" onClick={() => openDialog(activeBook)}>
                  {lang === 'en' ? 'Read note →' : '翻开短评 →'}
                </button>
              </div>
            </>
          ) : (
            <p className="spotlight-empty">{lang === 'en' ? 'No books in this shelf yet.' : '当前筛选下还没有书。'}</p>
          )}
        </aside>
      </div>

      <dialog
        className="book-dialog"
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="book-dialog-title"
      >
        <div className="book-dialog__inner">
          <div className="book-cover book-dialog__cover">{selected && <BookCover book={selected} />}</div>
          <div className="book-dialog__meta">
            <h3 id="book-dialog-title">{selected?.title ?? '书名'}</h3>
            <p className="book-dialog__sub">
              {selected
                ? `${selected.author} · ${lang === 'en' ? STATUS_EN[selected.status] : selected.statusLabel} (${selected.year})`
                : ''}
            </p>
            <p className="book-dialog__note">{selected?.note ?? (lang === 'en' ? 'No note yet.' : '暂无短评。')}</p>
          </div>
        </div>
        <div className="book-dialog__foot">
          <form method="dialog">
            <button className="dialog-close-btn" type="submit">
              {lang === 'en' ? 'Close' : '关闭'}
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
