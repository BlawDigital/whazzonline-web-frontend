'use client';

import { useState } from 'react';
import { ChevronRightIcon } from '../icons';

interface Props {
  totalPages?: number;
}

export function Pagination({ totalPages = 50 }: Props) {
  const [active, setActive] = useState(1);

  const navBtn =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5F5F5] bg-white transition-colors hover:bg-[#F4F4F4]';

  const numBtn =
    'flex h-10 w-10 items-center justify-center rounded-lg font-ui text-sm font-bold leading-5 text-[#1C1C1C] transition-colors hover:bg-[#F5F5F5]';

  return (
    <nav
      aria-label="Pagination"
      className="flex w-full items-center justify-end gap-2 p-6"
    >
      <button
        type="button"
        aria-label="Previous page"
        className={navBtn}
        onClick={() => setActive((p) => Math.max(1, p - 1))}
      >
        <ChevronRightIcon className="h-6 w-6 -scale-x-100" />
      </button>

      {[1, 2, 3].map((n) => (
        <button
          key={n}
          type="button"
          aria-current={active === n ? 'page' : undefined}
          onClick={() => setActive(n)}
          className={`${numBtn} ${
            active === n ? 'bg-[#27AE60] hover:bg-[#27AE60]' : ''
          }`}
        >
          {n}
        </button>
      ))}

      <span className={`${numBtn} cursor-default text-xl hover:bg-transparent`}>
        …
      </span>

      <button
        type="button"
        onClick={() => setActive(totalPages)}
        className={`${numBtn} ${
          active === totalPages ? 'bg-[#27AE60] hover:bg-[#27AE60]' : ''
        }`}
      >
        {totalPages}
      </button>

      <button
        type="button"
        aria-label="Next page"
        className={navBtn}
        onClick={() => setActive((p) => Math.min(totalPages, p + 1))}
      >
        <ChevronRightIcon className="h-6 w-6" />
      </button>
    </nav>
  );
}