import { site } from '../config';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-10">
      <div className="container-x flex flex-col gap-4 text-sm text-slate-500 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="flex items-center gap-2 font-semibold text-slate-300"><img src={`${import.meta.env.BASE_URL}tcc-logo.webp`} alt="" width={24} height={24} className="h-6 w-6 rounded" />{site.name}</p>
          <p className="mt-1">{site.descriptor}</p>
        </div>
        <p className="max-w-xl md:text-right">
          Independent studio building practical AI and automation solutions. Demonstrations and engineering projects are not presented as
          paid client engagements. Third-party company names in the research sample are used for illustration only and imply no relationship.
        </p>
      </div>
      <p className="container-x mt-6 text-xs text-slate-600">© {new Date().getFullYear()} {site.name}. All rights reserved. The TCC name, logo and character are the studio's own brand assets.</p>
    </footer>
  );
}
