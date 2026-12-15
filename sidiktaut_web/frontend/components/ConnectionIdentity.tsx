import { useState, useEffect } from 'react';
import { Check, Copy } from 'lucide-react';

interface IpData {
  ip: string;
  city: string;
  country_code: string;
  org: string;
}

export default function ConnectionIdentity() {
  const [ipData, setIpData] = useState<IpData | null>(null);
  const [ipCopied, setIpCopied] = useState(false);

  useEffect(() => {
    const fetchIpSmart = async () => {
      const cached = sessionStorage.getItem('sidiktaut_ip_cache');
      if (cached) {
        setIpData(JSON.parse(cached));
        return;
      }

      try {
        const res = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error("Lookup failed");
        const data = await res.json();
        const cleanData = {
          ip: data.ip, city: data.city, country_code: data.country_code, org: data.org
        };
        setIpData(cleanData);
        sessionStorage.setItem('sidiktaut_ip_cache', JSON.stringify(cleanData));
      } catch (e) {
        try {
          const resBackup = await fetch('https://ipwho.is/');
          if (!resBackup.ok) throw new Error("Backup lookup failed");
          const dataBackup = await resBackup.json();
          const cleanDataBackup = {
            ip: dataBackup.ip, city: dataBackup.city, country_code: dataBackup.country_code,
            org: dataBackup.connection?.isp || dataBackup.isp
          };
          setIpData(cleanDataBackup);
          sessionStorage.setItem('sidiktaut_ip_cache', JSON.stringify(cleanDataBackup));
        } catch (finalError) {
          setIpData({ ip: "Unavailable", city: "-", country_code: "-", org: "Unavailable" });
        }
      }
    };
    fetchIpSmart();
  }, []);

  const copyIp = () => {
    if (ipData?.ip && ipData.ip !== 'Unavailable') {
      navigator.clipboard.writeText(ipData.ip);
      setIpCopied(true);
      setTimeout(() => setIpCopied(false), 2000);
    }
  };

  return (
    <section aria-label="Your connection" className="pt-2">
      <h3 className="font-bold text-gray-600 dark:text-gray-300 text-xs uppercase tracking-widest mb-3 px-1">Your connection</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#121214] border border-gray-200 dark:border-gray-800 rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-gray-600 dark:text-gray-300 uppercase tracking-widest">Public IP</div>
            <p className="font-bold text-base text-gray-900 dark:text-white truncate">{ipData?.ip || "Loading..."}</p>
          </div>
          <button onClick={copyIp} aria-label="Copy public IP" className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white shrink-0 transition-colors">
            {ipCopied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <div className="bg-white dark:bg-[#121214] border border-gray-200 dark:border-gray-800 rounded-2xl px-4 py-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600 dark:text-gray-300">ISP</div>
          <p className="font-bold text-base text-gray-900 dark:text-white leading-snug break-words">{ipData?.org || "Detecting..."}</p>
        </div>
        <div className="bg-white dark:bg-[#121214] border border-gray-200 dark:border-gray-800 rounded-2xl px-4 py-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-600 dark:text-gray-300">Location</div>
          <p className="font-bold text-base text-gray-900 dark:text-white leading-snug">{ipData?.city ? `${ipData.city}, ${ipData.country_code}` : "Looking up..."}</p>
        </div>
      </div>
    </section>
  );
}
