/** The sign-up drawing: a school bag that packs itself as the form fills. */
export function SchoolBag({ book, pen, full }: { book: boolean; pen: boolean; full: boolean }) {
  return (
    <svg className="lps-art" viewBox="0 0 300 244" aria-hidden>
      <path className="lps-tw" d="M43 70h18M52 61v18" stroke="#161613" strokeWidth="2.6" strokeLinecap="round"/>
      <path className="lps-tw" d="M245 58h22M256 47v22" stroke="#161613" strokeWidth="2.6" strokeLinecap="round"/>
      <path className="lps-tw" d="M244 190h12M250 184v12" stroke="#161613" strokeWidth="2.6" strokeLinecap="round"/>
      <path className="lps-tw" d="M34 176h12M40 170v12" stroke="#161613" strokeWidth="2.6" strokeLinecap="round"/>
      <g className={full ? 'lps-bag lps-full' : 'lps-bag'}>
      <g className={book ? 'lps-item lps-in' : 'lps-item'}>
      <path d="M106.0 45.4 Q107.5 43.1 116.5 43.0 Q125.4 42.9 133.7 43.3 Q142.1 43.7 143.5 45.8 Q144.9 48.0 146.8 49.9 Q148.8 51.8 148.8 70.4 Q148.9 88.9 149.3 108.9 Q149.8 128.8 147.4 130.1 Q145.0 131.3 143.7 134.2 Q142.3 137.2 133.8 136.4 Q125.2 135.7 117.2 135.3 Q109.2 134.8 107.1 133.1 Q104.9 131.5 102.0 129.2 Q99.1 127.0 99.3 108.9 Q99.5 90.8 99.3 71.5 Q99.2 52.2 101.8 49.9 Q104.4 47.7 106.0 45.4Z" fill="#ff9e7d" transform="translate(6 7)"/>
      <path d="M106.0 45.4 Q107.5 43.1 116.5 43.0 Q125.4 42.9 133.7 43.3 Q142.1 43.7 143.5 45.8 Q144.9 48.0 146.8 49.9 Q148.8 51.8 148.8 70.4 Q148.9 88.9 149.3 108.9 Q149.8 128.8 147.4 130.1 Q145.0 131.3 143.7 134.2 Q142.3 137.2 133.8 136.4 Q125.2 135.7 117.2 135.3 Q109.2 134.8 107.1 133.1 Q104.9 131.5 102.0 129.2 Q99.1 127.0 99.3 108.9 Q99.5 90.8 99.3 71.5 Q99.2 52.2 101.8 49.9 Q104.4 47.7 106.0 45.4Z" fill="#ffe0d6" stroke="#161613" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M112 60h26M112 72h18" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className={pen ? 'lps-item lps-in' : 'lps-item'}>
      <g transform="rotate(14 186 90)">
      <path d="M174.4 57.9 Q174.1 42.9 175.5 40.5 Q176.9 38.2 179.7 36.0 Q182.5 33.8 184.5 34.0 Q186.5 34.2 189.2 33.9 Q191.9 33.5 194.3 36.5 Q196.8 39.5 198.1 41.9 Q199.3 44.2 199.7 58.9 Q200.1 73.6 200.3 87.2 Q200.6 100.8 200.9 114.9 Q201.2 129.0 194.0 129.8 Q186.8 130.7 179.9 130.3 Q173.1 130.0 172.9 115.9 Q172.8 101.8 173.7 87.3 Q174.7 72.9 174.4 57.9Z" fill="#ffcb45" transform="translate(6 7)"/>
      <path d="M174.4 57.9 Q174.1 42.9 175.5 40.5 Q176.9 38.2 179.7 36.0 Q182.5 33.8 184.5 34.0 Q186.5 34.2 189.2 33.9 Q191.9 33.5 194.3 36.5 Q196.8 39.5 198.1 41.9 Q199.3 44.2 199.7 58.9 Q200.1 73.6 200.3 87.2 Q200.6 100.8 200.9 114.9 Q201.2 129.0 194.0 129.8 Q186.8 130.7 179.9 130.3 Q173.1 130.0 172.9 115.9 Q172.8 101.8 173.7 87.3 Q174.7 72.9 174.4 57.9Z" fill="#ffefc0" stroke="#161613" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M174 54h26" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      </g>
      <path d="M122 98 C120 62 180 62 178 98" fill="none" stroke="#161613" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M90.8 131.7 Q93.0 115.5 97.7 109.9 Q102.5 104.2 107.4 98.1 Q112.2 91.9 122.0 91.0 Q131.9 90.2 140.9 88.3 Q149.9 86.4 158.9 88.0 Q167.9 89.5 178.1 91.4 Q188.4 93.3 193.6 98.4 Q198.8 103.4 203.3 109.9 Q207.7 116.4 208.6 132.2 Q209.4 147.9 210.9 163.5 Q212.5 179.0 213.7 195.9 Q214.9 212.7 211.4 215.5 Q208.0 218.3 204.9 222.7 Q201.7 227.0 188.3 226.4 Q174.9 225.9 162.5 226.4 Q150.1 227.0 137.5 227.0 Q124.8 226.9 111.1 226.4 Q97.4 225.8 94.0 222.9 Q90.6 220.0 87.9 215.5 Q85.2 211.1 85.5 195.2 Q85.8 179.3 87.2 163.6 Q88.6 148.0 90.8 131.7Z" fill="#8fc2ff" transform="translate(6 7)"/>
      <path d="M90.8 131.7 Q93.0 115.5 97.7 109.9 Q102.5 104.2 107.4 98.1 Q112.2 91.9 122.0 91.0 Q131.9 90.2 140.9 88.3 Q149.9 86.4 158.9 88.0 Q167.9 89.5 178.1 91.4 Q188.4 93.3 193.6 98.4 Q198.8 103.4 203.3 109.9 Q207.7 116.4 208.6 132.2 Q209.4 147.9 210.9 163.5 Q212.5 179.0 213.7 195.9 Q214.9 212.7 211.4 215.5 Q208.0 218.3 204.9 222.7 Q201.7 227.0 188.3 226.4 Q174.9 225.9 162.5 226.4 Q150.1 227.0 137.5 227.0 Q124.8 226.9 111.1 226.4 Q97.4 225.8 94.0 222.9 Q90.6 220.0 87.9 215.5 Q85.2 211.1 85.5 195.2 Q85.8 179.3 87.2 163.6 Q88.6 148.0 90.8 131.7Z" fill="#dcebff" stroke="#161613" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M126.5 161.2 Q132.2 155.4 140.5 155.6 Q148.7 155.8 158.2 156.0 Q167.7 156.2 173.4 161.3 Q179.2 166.5 183.6 171.4 Q188.0 176.3 188.2 179.1 Q188.5 181.8 188.7 186.3 Q189.0 190.7 184.0 195.8 Q179.0 200.8 173.3 205.3 Q167.7 209.7 158.3 210.0 Q149.0 210.3 139.9 209.6 Q130.9 208.9 126.1 204.0 Q121.2 199.1 116.4 194.0 Q111.6 188.8 111.1 185.5 Q110.7 182.1 110.8 178.9 Q111.0 175.6 115.9 171.3 Q120.8 167.0 126.5 161.2Z" fill="#b9d6ff" transform="translate(6 7)"/>
      <path d="M126.5 161.2 Q132.2 155.4 140.5 155.6 Q148.7 155.8 158.2 156.0 Q167.7 156.2 173.4 161.3 Q179.2 166.5 183.6 171.4 Q188.0 176.3 188.2 179.1 Q188.5 181.8 188.7 186.3 Q189.0 190.7 184.0 195.8 Q179.0 200.8 173.3 205.3 Q167.7 209.7 158.3 210.0 Q149.0 210.3 139.9 209.6 Q130.9 208.9 126.1 204.0 Q121.2 199.1 116.4 194.0 Q111.6 188.8 111.1 185.5 Q110.7 182.1 110.8 178.9 Q111.0 175.6 115.9 171.3 Q120.8 167.0 126.5 161.2Z" fill="#fff" stroke="#161613" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M124 172h52" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M88 138 C66 146 66 196 86 204" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M212 138 C234 146 234 196 214 204" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M104 120 Q150 108 196 120" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <path d="M44 234 Q150 231 258 235" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
  )
}
