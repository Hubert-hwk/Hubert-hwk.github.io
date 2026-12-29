import { useEffect, useRef, useState } from 'react';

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
  { key: 'all', label: '全部' },
  { key: 'reading', label: '在读' },
  { key: 'finished', label: '读完' },
  { key: 'wishlist', label: '想读' },
] as const;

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
  const [books, setBooks] = useState<Book[]>([]);
  const [filter, setFilter] = useState<'all' | 'reading' | 'finished' | 'wishlist'>('all');
  const [selected, setSelected] = useState<Book | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    fetch('/data/books.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : []))
      .then((json: Book[]) => setBooks(json))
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

  const visibleBooks = filter === 'all' ? books : books.filter((b) => b.status === filter);

  return (
    <>
      <div className="section-header">
        <div>
          <h2 id="library-heading">书架</h2>
          <p className="section-header__desc">读过的、正在翻的，以及放在床头准备读的书。点击书封翻看短评。</p>
        </div>
        <div className="book-filter" role="group" aria-label="筛选阅读状态">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={f.key === filter}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="library-grid">
        {visibleBooks.map((book) => (
          <button
            key={book.id}
            type="button"
            className="book-card"
            aria-label={`查看《${book.title}》的读书笔记`}
            onClick={() => {
              setSelected(book);
              dialogRef.current?.showModal();
            }}
          >
            <div className="book-cover">
              <BookCover book={book} />
            </div>
            <span className="book-card__title">{book.title}</span>
            <span className="book-card__author">{book.author}</span>
            <span className="book-card__status">
              {book.statusLabel} · {book.year}
            </span>
          </button>
        ))}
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
              {selected ? `${selected.author} · ${selected.statusLabel} (${selected.year})` : ''}
            </p>
            <p className="book-dialog__note">{selected?.note ?? '暂无短评。'}</p>
          </div>
        </div>
        <div className="book-dialog__foot">
          <form method="dialog">
            <button className="dialog-close-btn" type="submit">
              关闭
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
