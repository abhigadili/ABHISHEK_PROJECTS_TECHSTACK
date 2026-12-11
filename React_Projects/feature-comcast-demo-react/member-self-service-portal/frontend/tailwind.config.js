/** @type {import('tailwindcss').Config}
 *  Tokens lifted verbatim from xfinity.com (see reference/brand/xfinity-brand.md)
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // XSans = display/headings, DMSans = body. Both self-hosted from Xfinity's CDN.
        sans:    ['XSans', 'DMSans', 'Helvetica', 'sans-serif'],
        body:    ['DMSans', 'Helvetica', 'sans-serif'],
        display: ['XSans', 'DMSans', 'Helvetica', 'sans-serif'],
        mono:    ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        grey:   { 5:'#f6f6f9',  10:'#ececf2', 20:'#ceceda', 30:'#b1b1bd', 40:'#8b8b97',
                  50:'#62626c', 60:'#484851', 70:'#35353b', 80:'#232328', 90:'#141417' },
        purple: { 5:'#f1ecf8',  10:'#ded3f1', 20:'#bda7e3', 30:'#9c7bd5', 40:'#916cd0',
                  50:'#5a23b9', 60:'#481c94', 70:'#3d1881', 80:'#291155', 90:'#270e48' },
        blue:   { 5:'#d9e1f2',  10:'#8baff9', 20:'#4784ff', 30:'#3376ff', 40:'#2970ff',
                  50:'#1f69ff', 60:'#0051d0', 70:'#0040a3', 80:'#003485', 90:'#131e34' },
        green:  { 5:'#d9f2ea',  10:'#78e3bf', 20:'#0ac284', 30:'#009965', 40:'#008f5e',
                  50:'#008558', 60:'#006851', 70:'#005240', 80:'#003328', 90:'#0e2a21' },
        red:    { 5:'#f2d9e1',  10:'#ff99ba', 20:'#ff6194', 30:'#ff3878', 40:'#f0004d',
                  50:'#e6004a', 60:'#b7023c', 70:'#8f002f', 80:'#660021', 90:'#31111b' },
        orange: { 5:'#f2e1d9',  10:'#ffb68f', 20:'#ff8d52', 30:'#ff6f24', 40:'#f95600',
                  50:'#e64f00', 60:'#b33d00', 70:'#a33800', 80:'#8f3100', 90:'#392014' },
        yellow: { 5:'#f2ead9',  10:'#ffd88a', 20:'#ffc95c', 30:'#ffb829', 40:'#ffaa00',
                  50:'#b87700', 60:'#8f5d00', 70:'#7a5000', 80:'#664200', 90:'#352913' },
        pink:   { 5:'#fff2fe',  40:'#ff73f5', 50:'#c029c1', 60:'#b603ac' },
        // Xfinity Rewards tier colours (--prologue-*)
        tier: {
          silver:   '#cfcfcf', 'silver-alt':   '#fafafb',
          gold:     '#ffaa01', 'gold-alt':     '#f3ead9',
          platinum: '#1f6aff', 'platinum-alt': '#dae1f2',
          diamond:  '#5a23b9', 'diamond-alt':  '#f1ecf8',
        },
        line: '#dde2e6',
      },
      borderRadius: { sm:'4px', base:'8px', md:'12px', lg:'16px', xl:'24px', pill:'50px' },
      boxShadow: {
        xfin:   '0 4px 18px -4px rgba(95,95,95,.18)',
        xfinLg: '0 12px 34px -8px rgba(95,95,95,.26)',
        inset1: 'inset 0 0 0 1px #dde2e6',
      },
      backgroundImage: {
        expressive: 'linear-gradient(90deg,#28156b,#7b30ff)',
        'expressive-br': 'linear-gradient(135deg,#28156b 0%,#5a23b9 55%,#7b30ff 100%)',
      },
      keyframes: {
        riseIn: { from:{opacity:'0',transform:'translateY(10px)'}, to:{opacity:'1',transform:'none'} },
        shimmer:{ '100%':{transform:'translateX(100%)'} },
      },
      animation: { riseIn:'riseIn .4s cubic-bezier(.2,.7,.3,1) both' },
    },
  },
  plugins: [],
};
