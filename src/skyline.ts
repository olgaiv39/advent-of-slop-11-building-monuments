// An architectural vignette, composed from original vector studies of the landmarks.
export const skyline = `
<g class="warsaw-skyline" aria-hidden="true">
  <defs>
    <linearGradient id="skyline-body" x2="0" y2="1">
      <stop stop-color="#6f685c"/><stop offset="1" stop-color="#383a32"/>
    </linearGradient>
    <linearGradient id="skyline-haze" x2="0" y2="1">
      <stop stop-color="#31332c" stop-opacity="0"/><stop offset="1" stop-color="#605647" stop-opacity=".68"/>
    </linearGradient>
    <pattern id="skyline-windows" width="7" height="8" patternUnits="userSpaceOnUse">
      <path d="M1 1h2v3H1z" fill="#c6a681" opacity=".37"/>
    </pattern>
  </defs>
  <path d="M0 278V263H17V254H39V261H54V244H68V257H85V249H106V258H122V237H139V255H153V244H176V251H192V237H225V261H245V246H264V264H289V252H323V262H359V245H377V259H409V241H437V256H465V248H494V260H533V239H555V250H576V260H601V245H627V260H653V241H680V248H701V235H720V258H743V248H760V314H0Z" fill="#444537" opacity=".56"/>
  <!-- Warsaw Spire: its flared shoulders, pinched shaft and paired antennae. -->
  <g stroke="#a39783" stroke-width=".58" stroke-linejoin="round" opacity=".65">
    <path d="M184 128h25l5 8-7 54 10 92h-44l13-91-8-56z" fill="url(#skyline-body)"/>
    <path d="M191 128V103m10 25V91m-18 46h29m-27 17h24m-25 16h23m-23 23h21m-23 18h25m-27 16h30m-32 21h34m-21-115-2 57-3 83m14-140-2 57 5 83" fill="none"/>
    <path d="M156 237h18v44h-18zm62-10h21v54h-21z" fill="#48483c"/>
    <path d="M185 197h5v80h-8zm19-58h5l-4 44h-3z" fill="url(#skyline-windows)" stroke="none"/>
  </g>
  <!-- PKiN: stepped wings, deep pilasters, clock lantern, crown and spire. -->
  <g stroke="#b09b7d" stroke-width=".62" stroke-linejoin="round" opacity=".8">
    <path d="M240 281v-29h14v-15h11v-14h7v-27h6v-24h6v-26h5v-17h5v-12h5v-8h4V75h2v34h4v8h5v12h5v17h5v26h6v24h6v27h7v14h11v15h14v29z" fill="url(#skyline-body)"/>
    <path d="M240 252h128m-114-15h100m-89-14h78m-71-27h64m-58-24h52m-46-26h40m-35-17h30m-25-12h20m-28 55v64m6-63v64m24-64v64m6-64v64m-44 4v38m-8-38v38m52-38v38m8-38v38m-76-20v17m21-17v17m51-17v17m21-17v17" fill="none"/>
    <path d="M293 152h22v18h-22zM278 202h52v18h-52zM259 241h90v37h-90z" fill="url(#skyline-windows)" stroke="none"/>
    <circle cx="304" cy="139" r="4.3" fill="#dec39a"/><path d="M304 136v3l2 1" stroke="#675646"/>
    <path d="M298 112h12m-5-10V75" stroke="#d3ae7e"/>
  </g>
  <!-- Varso Tower: a tapering glass profile, stepped crown and long steel mast. -->
  <g stroke="#a4947b" stroke-width=".62" stroke-linejoin="round" opacity=".7">
    <path d="M546 123h37v13h10v145h-50V145h3z" fill="url(#skyline-body)"/>
    <path d="M547 123v-10h29v10m-16-10V47h1v66m-14 34h45m-45 18h45m-45 22h45m-45 22h45m-45 22h45m-45 22h45m-35-127v152m9-152v152m9-152v152m10-140v140" fill="none"/>
    <path d="M548 145h36v131h-36z" fill="url(#skyline-windows)" stroke="none"/>
    <path d="M530 249h13v32h-13zm62-21h27v53h-27z" fill="#47493c"/>
  </g>
  <path d="M509 286c66-2 146 8 251-6v45H499z" fill="#586467" opacity=".25"/>
  <!-- Świętokrzyski Bridge: a single splayed pylon and two cable fans. -->
  <g fill="none" stroke="#b4a387" stroke-linecap="round" opacity=".74">
    <path d="M561 291Q657 284 759 279" stroke-width="2.6"/>
    <path d="M694 289l5-90h3l7 87m-12-52 8-1" stroke-width="1.55"/>
    <path d="M699 203l-90 85m90-78-76 77m76-71-62 70m62-64-48 62m48-56-34 55m34-49-20 48m23-79 54 76m-54-70 46 70m-46-64 38 65m-37-59 29 60m-29-53 21 54m-20-47 13 47" stroke-width=".52"/>
    <path d="M623 286v13m107-18v15" stroke-width="1.3"/>
  </g>
  <rect x="0" y="249" width="760" height="74" fill="url(#skyline-haze)"/>
</g>`;
