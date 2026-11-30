import type {Config} from 'tailwindcss';
export default {
 content:['./src/**/*.{ts,tsx}'],
 theme:{extend:{colors:{ink:'#182c29',moss:'#344d45',paper:'#f7f8f2',lime:'#d5f46b',muted:'#6d7873'},fontFamily:{sans:['"DM Sans"','sans-serif'],display:['"Manrope"','sans-serif']},backgroundImage:{result:'radial-gradient(ellipse at 100% 0%, #426b50 0%, transparent 65%), linear-gradient(#193c32,#193c32)'}}},
 plugins:[],
} satisfies Config;
