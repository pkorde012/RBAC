import React from 'react';


function SlotDigit({ digit, delay = 0 }) {
  const num = parseInt(digit, 10);
  const isDigit = !isNaN(num) && num >= 0 && num <= 9;
  if (!isDigit) {
    return (
      <span className="inline-block font-extrabold text-inherit select-none align-baseline">
        {digit}
      </span>
    );
  }

  return (
    <span
      className="inline-block relative overflow-hidden h-[1.14em] leading-none select-none"
      style={{
        width: '0.62em',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span
        className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.34,1.35,0.64,1)] will-change-transform"
        style={{
          transform: `translateY(-${num * 10}%)`,
          transitionDelay: `${delay}ms`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className="h-[1.14em] flex items-center justify-center font-extrabold tracking-tight text-inherit"
          >
            {n}
          </span>
        ))}
      </span>
     
      <span className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-white/90 via-white/40 to-transparent z-10" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-t from-white/90 via-white/40 to-transparent z-10" />
    </span>
  );
}


export function Odometer({ value }) {
  const str = String(value || '');
  const currencyMatch = str.match(/^[₹$€£]/);
  const currency = currencyMatch ? currencyMatch[0] : '';
  let rest = currency ? str.slice(currency.length) : str;

  // Ensure 4+ digit values are comma-separated
  if (/^\d{4,}$/.test(rest.trim())) {
    rest = Number(rest).toLocaleString('en-IN');
  }

  const chars = rest.split('');

  return (
    <span className="inline-flex items-baseline font-extrabold tracking-tight text-[#111827] tabular-nums">
      {currency && (
        <span
          key={currency}
          className="text-[0.62em] font-extrabold text-[#111827] mr-1 self-start pt-1 transition-all duration-300"
        >
          {currency}
        </span>
      )}
      <span className="inline-flex items-baseline">
        {chars.map((char, i) => {
          // Align key from right so position indices remain stable across numerical steps
          const fromRight = chars.length - 1 - i;
          const isNum = /[0-9]/.test(char);
          const delay = isNum ? i * 45 : 0;

          return (
            <SlotDigit
              key={`col-${fromRight}`}
              digit={char}
              delay={delay}
            />
          );
        })}
      </span>
    </span>
  );
}

export const SlotCounter = Odometer;
export default Odometer;
