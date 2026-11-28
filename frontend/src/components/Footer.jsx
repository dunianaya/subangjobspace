import React from 'react';
import { Briefcase, Heart, Shield, CheckCircle } from 'lucide-react';

const Footer = ({ setActivePage }) => {
  const districts = [
    'Subang Kota', 'Kalijati', 'Cibogo', 'Pagaden', 'Jalancagak', 
    'Cipeundeuy', 'Purwadadi', 'Pamanukan', 'Dawuan', 'Ciater'
  ];

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 pt-12 pb-8 border-t border-slate-800 dark:border-slate-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white">
                <Briefcase className="w-4 h-4 text-orange-200 stroke-[2.5]" />
              </div>
              <span className="font-extrabold text-white text-base tracking-tight">Subang Job Space</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Platform bursa kerja profesional, talenta #OpenToWork, dan jejaring karier modern wilayah Kabupaten Subang dan sekitarnya.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400">
              <Shield className="w-3.5 h-3.5" />
              <span>Shared Hosting & cPanel Ready</span>
            </div>
          </div>

          {/* District Highlights */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-3">
              Kawasan Industri & Wilayah Kerja Subang
            </h4>
            <div className="flex flex-wrap gap-2">
              {districts.map((district) => (
                <span
                  key={district}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700/60 transition-colors cursor-pointer"
                  onClick={() => {
                    if (setActivePage) setActivePage('jobs');
                  }}
                >
                  📍 {district}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-3">
              Menghubungkan kawasan industri Kalijati, Cibogo Energetic Center, Smartpolitan Subang, hingga sentra UMKM Ciater & Jalancagak.
            </p>
          </div>

          {/* Quick links & Features */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-3">
              Fitur Unggulan
            </h4>
            <ul className="text-xs space-y-2 text-slate-400">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>Interactive Social Feed (Open to Work)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>CV ATS & Design PDF Generator</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>1-Click Apply dengan Profil Tersimpan</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>Multi-Role RBAC (Pencari Kerja, Perusahaan, Admin)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© 2026 Subang Job Space. Hak Cipta Dilindungi.</p>
          <p className="flex items-center gap-1">
            Dibangun dengan <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> untuk kemajuan ekosistem tenaga kerja Subang
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

