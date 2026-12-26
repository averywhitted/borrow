/**
 * Drawn covers for the sample books, from the approved mockups. Shapes only, on a
 * 120 x 180 sheet: lib/cover.ts adds the title and author.
 */
export interface CoverArt {
  bg: string;
  /** Title color. */
  ink: string;
  /** Author color. */
  by: string;
  art: string;
}

export const COVER_ART: Record<string, CoverArt> = {
  'convenience-store-woman': {
    bg: '#F4F5F0', ink: '#15161A', by: '#15161A',
    art: '<rect x="10" y="78" width="16" height="20" rx="2" fill="#E0402A"/><rect x="10" y="104" width="16" height="20" rx="2" fill="#2C8A5B"/><rect x="10" y="130" width="16" height="20" rx="2" fill="#1C7FA6"/><rect x="31" y="78" width="16" height="20" rx="2" fill="#F2B631"/><rect x="31" y="104" width="16" height="20" rx="2" fill="#E0402A"/><rect x="31" y="130" width="16" height="20" rx="2" fill="#2C8A5B"/><rect x="52" y="78" width="16" height="20" rx="2" fill="#E98CA4"/><rect x="52" y="104" width="16" height="20" rx="2" fill="#F2B631"/><rect x="52" y="130" width="16" height="20" rx="2" fill="#E0402A"/><rect x="73" y="78" width="16" height="20" rx="2" fill="#1C7FA6"/><rect x="73" y="104" width="16" height="20" rx="2" fill="#E98CA4"/><rect x="73" y="130" width="16" height="20" rx="2" fill="#F2B631"/><rect x="94" y="78" width="16" height="20" rx="2" fill="#2C8A5B"/><rect x="94" y="104" width="16" height="20" rx="2" fill="#1C7FA6"/><rect x="94" y="130" width="16" height="20" rx="2" fill="#E98CA4"/>',
  },
  'dune': {
    bg: '#EFB04A', ink: '#7E321B', by: '#FFE9C2',
    art: '<circle cx="88" cy="58" r="13" fill="#FFF3D6"/><circle cx="66" cy="76" r="6" fill="#FFF3D6"/><path d="M0 118Q40 78 76 108T120 98v82H0z" fill="#C9632C"/><path d="M0 146Q50 108 120 150v30H0z" fill="#7E321B"/>',
  },
  'fahrenheit-451': {
    bg: '#F7D648', ink: '#15161A', by: '#15161A',
    art: '<path d="M60 58c20 20 24 34 14 48-4 6-24 6-28 0-9-13-1-23 4-29 2 7 5 9 7 9 4-9 1-17 3-28z" fill="#E0402A"/><path d="M55 104h10v48H55z" fill="#15161A"/>',
  },
  'giovannis-room': {
    bg: '#1D5D8C', ink: '#fff', by: '#fff',
    art: '<path d="M34 62h52v88H34z" fill="#F8CF5B"/><path d="M58 62h4v88h-4zM34 102h52v4H34z" fill="#1D5D8C"/><path d="M34 150h52v5H34z" fill="#0F3654"/>',
  },
  'jane-eyre': {
    bg: '#23483B', ink: '#F3E9C6', by: '#F3E9C6',
    art: '<circle cx="90" cy="70" r="12" fill="#F3E9C6"/><path d="M0 140Q60 96 120 136v44H0z" fill="#12291F"/><path d="M30 126V96l14-12 14 12v26z" fill="#0A1A13"/><path d="M39 100h10v13H39z" fill="#F6B73C"/>',
  },
  'kindred': {
    bg: '#74202C', ink: '#fff', by: '#fff',
    art: '<circle cx="46" cy="104" r="30" fill="#E7A84B"/><circle cx="76" cy="104" r="30" fill="#D9603B"/><path d="M61 78a30 30 0 0 1 0 52 30 30 0 0 1 0-52z" fill="#fff"/>',
  },
  'life-of-pi': {
    bg: '#F0673A', ink: '#15161A', by: '#fff',
    art: '<circle cx="78" cy="72" r="30" fill="#FFD27A"/><path d="M0 112q15-12 30 0t30 0 30 0 30 0v68H0z" fill="#1C6A86"/><path d="M0 130q15-12 30 0t30 0 30 0 30 0v50H0z" fill="#0F3F55"/><path d="M34 104h44l-8 14H42z" fill="#fff"/><path d="M56 102V70l18 30z" fill="#15161A"/>',
  },
  'lord-of-the-flies': {
    bg: '#F4A3B4', ink: '#15161A', by: '#fff',
    art: '<path d="M0 134h120v46H0z" fill="#2B5FA6"/><path d="M14 136q46-54 92 0z" fill="#1F6B4A"/><path d="M62 104q-12-12 0-22t0-24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
  },
  'macbeth': {
    bg: '#201C2E', ink: '#fff', by: '#C9C3DC',
    art: '<path d="M22 112V70l19 20 19-32 19 32 19-20v42z" fill="#DC3A2C"/><path d="M22 118h76v8H22z" fill="#DC3A2C"/><path d="M60 126v26" stroke="#DC3A2C" stroke-width="5"/>',
  },
  'normal-people': {
    bg: '#8FCDB9', ink: '#15161A', by: '#15161A',
    art: '<path d="M18 160V108a21 21 0 0 1 42 0v52z" fill="#1E5A4C"/><path d="M60 160v-36a21 21 0 0 1 42 0v36z" fill="#F16A4B"/>',
  },
  'orbital': {
    bg: '#0B1730', ink: '#fff', by: '#fff',
    art: '<circle cx="60" cy="196" r="82" fill="#2D7FC1"/><path d="M8 142q30 10 52-6t48 4" stroke="#BFE3F5" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="96" rx="50" ry="16" fill="none" stroke="#fff" stroke-width="1.6" transform="rotate(-18 60 96)"/><circle cx="102" cy="76" r="4" fill="#F9A03F"/>',
  },
  'piranesi': {
    bg: '#CFE4EA', ink: '#1E3557', by: '#fff',
    art: '<path d="M9 138V80a14 14 0 0 1 28 0v58z" fill="#1E3557"/><path d="M46 138V80a14 14 0 0 1 28 0v58z" fill="#1E3557"/><path d="M83 138V80a14 14 0 0 1 28 0v58z" fill="#1E3557"/><path d="M0 134q15-9 30 0t30 0 30 0 30 0v46H0z" fill="#3E88A5"/>',
  },
  'project-hail-mary': {
    bg: '#15161A', ink: '#fff', by: '#fff',
    art: '<circle cx="90" cy="86" r="34" fill="#F5B43A"/><path d="M8 146L74 88" stroke="#fff" stroke-width="3"/><path d="M66 84l18-6-8 17z" fill="#fff"/>',
  },
  'the-catcher-in-the-rye': {
    bg: '#A82F2A', ink: '#fff', by: '#fff',
    art: '<g stroke="#F6C64F" stroke-width="3" fill="none"><path d="M36 180Q40 110 30 72"/><path d="M64 180Q62 120 70 60"/><path d="M92 180Q88 130 98 84"/></g><g fill="#F6C64F"><ellipse cx="25" cy="70" rx="4" ry="7" transform="rotate(-25 25 70)"/><ellipse cx="37" cy="70" rx="4" ry="7" transform="rotate(25 37 70)"/><ellipse cx="25" cy="81" rx="4" ry="7" transform="rotate(-25 25 81)"/><ellipse cx="37" cy="81" rx="4" ry="7" transform="rotate(25 37 81)"/><ellipse cx="25" cy="92" rx="4" ry="7" transform="rotate(-25 25 92)"/><ellipse cx="37" cy="92" rx="4" ry="7" transform="rotate(25 37 92)"/><ellipse cx="25" cy="103" rx="4" ry="7" transform="rotate(-25 25 103)"/><ellipse cx="37" cy="103" rx="4" ry="7" transform="rotate(25 37 103)"/><ellipse cx="63" cy="60" rx="4" ry="7" transform="rotate(-25 63 60)"/><ellipse cx="75" cy="60" rx="4" ry="7" transform="rotate(25 75 60)"/><ellipse cx="63" cy="71" rx="4" ry="7" transform="rotate(-25 63 71)"/><ellipse cx="75" cy="71" rx="4" ry="7" transform="rotate(25 75 71)"/><ellipse cx="63" cy="82" rx="4" ry="7" transform="rotate(-25 63 82)"/><ellipse cx="75" cy="82" rx="4" ry="7" transform="rotate(25 75 82)"/><ellipse cx="63" cy="93" rx="4" ry="7" transform="rotate(-25 63 93)"/><ellipse cx="75" cy="93" rx="4" ry="7" transform="rotate(25 75 93)"/><ellipse cx="91" cy="82" rx="4" ry="7" transform="rotate(-25 91 82)"/><ellipse cx="103" cy="82" rx="4" ry="7" transform="rotate(25 103 82)"/><ellipse cx="91" cy="93" rx="4" ry="7" transform="rotate(-25 91 93)"/><ellipse cx="103" cy="93" rx="4" ry="7" transform="rotate(25 103 93)"/><ellipse cx="91" cy="104" rx="4" ry="7" transform="rotate(-25 91 104)"/><ellipse cx="103" cy="104" rx="4" ry="7" transform="rotate(25 103 104)"/><ellipse cx="91" cy="115" rx="4" ry="7" transform="rotate(-25 91 115)"/><ellipse cx="103" cy="115" rx="4" ry="7" transform="rotate(25 103 115)"/></g>',
  },
  'the-midnight-library': {
    bg: '#13245A', ink: '#fff', by: '#fff',
    art: '<circle cx="86" cy="62" r="14" fill="#F8E9B0"/><circle cx="80" cy="58" r="13" fill="#13245A"/><rect x="10" y="112" width="8" height="38" fill="#F2B631"/><rect x="20" y="105" width="8" height="45" fill="#E0637F"/><rect x="30" y="98" width="8" height="52" fill="#69B8D6"/><rect x="40" y="108" width="8" height="42" fill="#fff"/><rect x="50" y="101" width="8" height="49" fill="#F2B631"/><rect x="60" y="111" width="8" height="39" fill="#E0637F"/><rect x="70" y="104" width="8" height="46" fill="#69B8D6"/><rect x="80" y="97" width="8" height="53" fill="#fff"/><rect x="90" y="107" width="8" height="43" fill="#F2B631"/><rect x="100" y="100" width="8" height="50" fill="#E0637F"/><path d="M6 150h108v4H6z" fill="#fff"/>',
  },
  'the-remains-of-the-day': {
    bg: '#22385F', ink: '#fff', by: '#fff',
    art: '<circle cx="60" cy="112" r="38" fill="#F29C6B"/><g fill="#22385F"><path d="M0 112h120v5H0zM0 124h120v6H0zM0 136h120v20H0z"/></g>',
  },
};
