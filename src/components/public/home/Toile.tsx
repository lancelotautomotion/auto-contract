/* Toile de Jouy pattern: pastoral French engraving, redrawn as line art in Kordia violet.
   Two vignettes per tile, offset like a printed fabric repeat. */
export default function Toile({ id = 'kp-toile' }: { id?: string }) {
  return (
    <svg className="kp-toile" aria-hidden width="100%" height="100%">
      <defs>
        <pattern id={id} width="360" height="360" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
            {/* Vignette 1: the gîte, a tree, a cypress, hills */}
            <path d="M8 156 C 54 136, 120 140, 196 152" />
            <path d="M22 162 l8 -3 M44 160 l9 -3 M70 158 l8 -2 M150 156 l9 -2 M172 158 l8 -2" />
            <path d="M58 146 V 100 H 132 V 146" />
            <path d="M50 102 L 95 66 L 140 102" />
            <path d="M58 94 L 95 66 L 132 94" opacity=".5" />
            <path d="M66 90 l58 0 M74 84 l42 0 M82 78 l26 0" opacity=".45" />
            <path d="M114 74 V 60 h 9 V 80" />
            <path d="M116 56 q4 -6 0 -12 q-4 -6 2 -12" opacity=".55" />
            <path d="M88 146 V 126 a7 7 0 0 1 14 0 V 146" />
            <rect x="66" y="108" width="13" height="12" />
            <path d="M72.5 108 v12 M66 114 h13" />
            <rect x="111" y="108" width="13" height="12" />
            <path d="M117.5 108 v12 M111 114 h13" />
            <path d="M58 146 h74" />
            <path d="M36 150 V 114" />
            <path d="M16 110 a12 12 0 0 1 8 -18 a14 14 0 0 1 24 -6 a12 12 0 0 1 14 16 a11 11 0 0 1 -6 17 H 22 a9 9 0 0 1 -6 -9 z" />
            <path d="M24 104 q6 -4 10 2 M38 96 q6 -4 10 2 M30 112 q6 -4 10 2" opacity=".5" />
            <path d="M166 150 V 128" />
            <path d="M166 130 C 152 118, 156 74, 166 56 C 176 74, 180 118, 166 130 z" />
            <path d="M162 112 l8 -6 M161 98 l9 -6 M163 84 l6 -5" opacity=".5" />
            <path d="M120 30 q5 -5 10 0 q5 -5 10 0 M150 44 q4 -4 8 0 q4 -4 8 0" />

            {/* Vignette 2: lavender rows, a sheep, a fence, a well */}
            <g transform="translate(176 186)">
              <path d="M0 150 L 70 92 M30 154 L 92 96 M62 156 L 112 100 M96 158 L 132 104" />
              <path d="M10 140 l4 -6 M22 130 l4 -6 M34 120 l4 -6 M46 110 l4 -6 M42 142 l4 -6 M54 132 l4 -6 M66 122 l4 -6 M78 112 l4 -6 M76 144 l4 -6 M88 134 l4 -6 M100 124 l3 -6 M108 146 l3 -6 M118 134 l3 -6" opacity=".6" />
              <path d="M112 62 a10 10 0 0 1 10 -10 a10 10 0 0 1 18 2 a9 9 0 0 1 12 8 a8 8 0 0 1 -4 14 h-30 a9 9 0 0 1 -6 -14 z" />
              <path d="M150 62 a6 6 0 0 1 10 -2 l4 4 a4 4 0 0 1 -4 6 h-6" />
              <path d="M122 76 v8 M130 76 v8 M140 76 v8 M148 76 v8" />
              <path d="M6 70 H 92 M6 80 H 92 M14 62 v28 M40 62 v28 M66 62 v28 M90 62 v28" />
              <path d="M150 20 h30 v26 h-30 z M146 20 h38 M152 20 L 165 6 L 178 20 M165 6 v-4" />
              <path d="M156 32 h18" opacity=".5" />
              <path d="M40 18 q5 -5 10 0 q5 -5 10 0" />
            </g>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
