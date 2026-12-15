import { useState, memo } from 'react';
import { Terminal, Chrome, Github, Shield, Code, Server, Layout, Network, Cpu, Copy, ExternalLink, Zap, ChevronLeft, ArrowRight, Instagram, Linkedin, Mail, Check, AlertCircle, Play, FileText, Download, FileDown, ArrowLeft, ArrowRightCircle, ArrowRightIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function PrimaryBtn({ icon: Icon, label, onClick, className = "bg-gray-900 text-white dark:bg-white dark:text-gray-900 hover:opacity-80" }: any) {
  return (
    <button onClick={onClick} className={`px-6 py-3 md:px-8 md:py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgb(0,0,0,0.05)] border border-transparent transition-all active:scale-95 text-sm md:text-base ${className}`}>
      {Icon && <Icon size={18} />} {label}
    </button>
  );
}

function SecondaryBtn({ icon: Icon, label, onClick, className = "bg-black/20 text-white hover:bg-black/30 border-white/20" }: any) {
  return (
    <button onClick={onClick} className={`px-5 py-3 md:px-6 md:py-4 rounded-2xl font-bold flex items-center justify-center gap-2 border transition-all text-sm md:text-base ${className}`}>
      {Icon && <Icon size={18} />} {label}
    </button>
  );
}

function FeatureCard({ icon: Icon, title, desc }: any) {
  return (
    <div className="flex flex-col gap-3 h-full py-2">
      <div className="text-gray-900 dark:text-white">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      <div>
        <h4 className="font-bold text-base md:text-lg text-gray-900 dark:text-white mb-1 tracking-tight">{title}</h4>
        <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

export const BrowserView = memo(function BrowserView() {
  const handleDownloadZip = () => { window.open('https://github.com/yudhadevsec/Sidiktaut-Project/releases/latest', '_blank', 'noopener,noreferrer'); };

  return (
    <div className="space-y-8 md:space-y-10 pb-8">

      <div className="bg-transparent pt-4 pb-4 md:pt-6 md:pb-8 text-gray-900 dark:text-white flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8">
        <div className="max-w-2xl w-full">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
            SidikTaut <span className="text-gray-400 dark:text-gray-600">Extension</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base leading-relaxed max-w-xl mb-6">
            Check a link without leaving the page. A Manifest V3 extension for Chrome and Chromium browsers that sends the link to the Sidiktaut backend and shows the result.
          </p>
          <PrimaryBtn icon={Download} label="Download from GitHub Releases" onClick={handleDownloadZip} />
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 border-y border-gray-100 dark:border-gray-800/50 py-8">
        <FeatureCard icon={Zap} title="Right-click scan" desc="Right-click any link and scan it before opening it." />
        <FeatureCard icon={Shield} title="Page check prompt" desc="Asks before scanning a newly opened page, and can be turned off." />
        <FeatureCard icon={Cpu} title="Small footprint" desc="Runs as a Manifest V3 service worker and only calls the backend when you scan." />
      </div>


      <div className="max-w-3xl">
        <h3 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white mb-6">Install in developer mode</h3>
        <div className="space-y-4">
          <StepItem number="1" title="Download and extract">Download the extension zip from GitHub Releases, then extract it into a folder.</StepItem>
          <StepItem number="2" title="Open the extensions page">Go to <code className="text-gray-900 dark:text-white font-mono bg-gray-100 dark:bg-white/10 px-1 rounded">chrome://extensions</code> in your browser.</StepItem>
          <StepItem number="3" title="Turn on developer mode">Enable the <b>Developer mode</b> toggle in the top right corner.</StepItem>
          <StepItem number="4" title="Load unpacked">Click <b>Load unpacked</b> and select the extracted extension folder.</StepItem>
        </div>
      </div>
    </div>
  );
});

export const CliView = memo(function CliView() {
  const [installCopied, setInstallCopied] = useState(false);
  const handleDownloadCli = () => { window.open('https://github.com/yudhadevsec/Sidiktaut-Project/releases/latest', '_blank', 'noopener,noreferrer'); };
  const copyInstall = () => { navigator.clipboard.writeText('python sidiktaut.py'); setInstallCopied(true); setTimeout(() => setInstallCopied(false), 2000); }

  return (
    <div className="space-y-8 md:space-y-10 pb-8">

      <div className="bg-transparent pt-4 pb-4 md:pt-6 md:pb-8 text-gray-900 dark:text-white flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8">
        <div className="max-w-2xl w-full">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
            SidikTaut <span className="text-gray-400 dark:text-gray-600 font-mono">CLI</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base leading-relaxed max-w-xl mb-6">
            URL analysis from the terminal, with redirect tracing and a text report you can save.
          </p>
          <PrimaryBtn icon={Download} label="Download from GitHub Releases" onClick={handleDownloadCli} />
        </div>


        <div className="w-full md:w-auto md:min-w-[320px]">
          <p className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Run Program</p>
          <div className="bg-gray-50 dark:bg-[#121214] rounded-2xl border border-gray-100 dark:border-gray-800 p-4 flex items-center justify-between group">
            <code className="text-gray-900 dark:text-white font-mono text-sm mr-2">$ python sidiktaut.py</code>
            <div onClick={copyInstall} className="p-2.5 bg-white dark:bg-[#2c2c2e] hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl cursor-pointer transition-colors shadow-sm">
              {installCopied ? <Check size={16} className="text-gray-900 dark:text-white" /> : <Copy size={16} className="text-gray-400 hover:text-gray-900 dark:hover:text-white" />}
            </div>
          </div>
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 border-y border-gray-100 dark:border-gray-800/50 py-8">
        <FeatureCard icon={Network} title="Redirect tracing" desc="Follows short links and redirect chains to the final destination." />
        <FeatureCard icon={FileText} title="Vendor detail" desc="Shows detection results per antivirus engine." />
        <FeatureCard icon={Download} title="Saved reports" desc="Writes the analysis to a text file for your records." />
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10 pt-2">
        <div>
          <h3 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white mb-6">Examples</h3>
          <div className="space-y-4">
            <CodeBlock title="Basic scan" cmd="python sidiktaut.py -u example.com" />
            <CodeBlock title="Scan with detail and saved report" cmd="python sidiktaut.py -u example.com -d -o report.txt" />
            <CodeBlock title="Interactive mode" cmd="python sidiktaut.py" />
          </div>
        </div>

        <div>
          <h3 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white mb-6">Arguments</h3>
          <div className="space-y-4">
            <div className="flex flex-col gap-1 border-b border-gray-100 dark:border-gray-800/50 pb-4">
              <code className="text-gray-900 dark:text-white font-mono font-bold text-sm">-u, --url</code>
              <span className="text-gray-500 dark:text-gray-400 text-sm">URL to scan</span>
            </div>
            <div className="flex flex-col gap-1 border-b border-gray-100 dark:border-gray-800/50 pb-4">
              <code className="text-gray-900 dark:text-white font-mono font-bold text-sm">-d, --detail</code>
              <span className="text-gray-500 dark:text-gray-400 text-sm">Show the full vendor report</span>
            </div>
            <div className="flex flex-col gap-1 border-b border-gray-100 dark:border-gray-800/50 pb-4">
              <code className="text-gray-900 dark:text-white font-mono font-bold text-sm">-o, --output</code>
              <span className="text-gray-500 dark:text-gray-400 text-sm">Save the report to a text file</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export const TeamView = memo(function TeamView() {
  const [selectedMember, setSelectedMember] = useState<any>(null);

  const teamMembers = [
    {
      name: 'Yudha Pratama',
      role: 'Lead developer',
      image: '/yudha.png',
      short_desc: 'Builds the web app, backend, extension, and CLI.',
      full_desc: 'Builds Sidiktaut end to end: the Python CLI, the Flask backend and its SSRF checks, the browser extension, and this web interface.',
      skills: ['Python', 'React', 'Cybersecurity', 'API security'],
      color: 'red',
      github: 'https://github.com/yudhadevsec',
      linkedin: 'https://linkedin.com/in/yudhadev-sec',
      instagram: 'https://instagram.com/farazlogic'
    },
    {
      name: 'Gyelgha Chonda',
      role: 'Extension Specialist & Quality Assurance',
      image: '/chonda.jpeg',
      short_desc: 'Extension Testing & Bug Hunting.',
      full_desc: 'Tests the browser extension by hand, reports bugs, and checks that fixes work before release.',
      skills: ['Manual testing', 'Bug reporting', 'Black box testing'],
      color: 'yellow',
      github: 'https://github.com/chondhayam',
      linkedin: '',
      instagram: 'https://instagram.com/chondha_'
    },
    {
      name: 'Bram Lumozato M.',
      role: 'Web Quality Assurance',
      image: '/bram.jpg',
      short_desc: 'Web Interface & Responsive Testing.',
      full_desc: 'Tests the web interface at different screen sizes and reports layout and responsive issues.',
      skills: ['Responsive testing', 'Visual checks', 'Cross-browser testing'],
      color: 'green',
      github: 'https://github.com/brrm438',
      linkedin: 'https://linkedin.com/in/bram-lumozato-manao-9616a231b',
      instagram: 'https://instagram.com/brammanaoo'
    }
  ];

  const transitionSettings = { duration: 0.4, ease: [0.22, 1, 0.36, 1] };
  const detailVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } };
  const gridVariants = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

  return (
    <AnimatePresence mode="wait">
      {selectedMember ? (
        <motion.div key="detail" variants={detailVariants} initial="hidden" animate="visible" exit="exit" transition={transitionSettings} className="py-2 md:py-4 max-w-4xl">
          <button onClick={() => setSelectedMember(null)} className="mb-6 md:mb-8 flex items-center gap-3 text-sm font-bold text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors group">
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-1" /> Back
          </button>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-32 h-32 md:w-48 md:h-48 shrink-0 overflow-hidden rounded-full">
              <img src={selectedMember.image} alt={selectedMember.name} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="flex-1 mt-2 md:mt-4">
              <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{selectedMember.role}</p>
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">{selectedMember.name}</h1>
              <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 leading-relaxed mb-6">{selectedMember.full_desc}</p>

              <div className="mb-8">
                <p className="text-[10px] md:text-xs font-bold text-gray-900 dark:text-white leading-relaxed">
                  {selectedMember.skills.join(', ')}
                </p>
              </div>


              <div className="flex gap-5">
                {selectedMember.github && <a href={selectedMember.github} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"><Github size={20} /></a>}
                {selectedMember.linkedin && <a href={selectedMember.linkedin} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"><Linkedin size={20} /></a>}
                {selectedMember.instagram && <a href={selectedMember.instagram} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"><Instagram size={20} /></a>}
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div key="grid" variants={gridVariants} initial="hidden" animate="visible" exit="exit" transition={transitionSettings} className="space-y-6 md:space-y-8 pb-8">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-4xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">Meet the Team</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">The students who built and tested Sidiktaut.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {teamMembers.map((member) => (
              <motion.div key={member.name} layoutId={member.name} onClick={() => setSelectedMember(member)} className="group cursor-pointer flex flex-row items-center gap-4 relative p-2 hover:bg-gray-50 dark:hover:bg-white/5 rounded-2xl transition-colors">
                <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 overflow-hidden rounded-full relative z-10">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover transition-all duration-500 ease-out transform group-hover:scale-110" loading="lazy" />
                </div>
                <div className="flex-1 relative z-10">
                  <p className="text-[9px] font-bold uppercase tracking-widest mb-1 text-gray-400">{member.role}</p>
                  <h3 className="text-base md:text-lg font-black text-gray-900 dark:text-white tracking-tight mb-1">{member.name}</h3>
                  <div className="flex items-center gap-1 text-[10px] md:text-xs font-bold text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                    View details <ArrowRight size={12} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

function StepItem({ number, title, children }: any) { return (<div className="flex gap-4 md:gap-5"><div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white flex items-center justify-center font-black text-xs md:text-sm shrink-0 border border-gray-200 dark:border-gray-800">{number}</div><div><h4 className="font-bold text-gray-900 dark:text-white text-sm md:text-base mb-1">{title}</h4><p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{children}</p></div></div>) }
function SpecItem({ label, value }: any) { return (<li className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4 border-b border-gray-200 dark:border-gray-700/50 pb-3 last:border-0 last:pb-0"><span className="text-gray-500 dark:text-gray-400 font-medium text-xs uppercase tracking-wide sm:normal-case sm:tracking-normal">{label}</span><span className="font-bold text-gray-900 dark:text-white text-sm sm:text-right">{value}</span></li>) }
function CodeBlock({ title, cmd }: any) { const [isCopied, setIsCopied] = useState(false); const handleCopy = () => { navigator.clipboard.writeText(cmd); setIsCopied(true); setTimeout(() => setIsCopied(false), 2000); }; return (<div className="group"><p className="text-[10px] md:text-xs font-bold text-gray-400 mb-2 ml-2 uppercase tracking-wider">{title}</p><div className="bg-gray-50 dark:bg-[#121214] rounded-[1.5rem] md:rounded-[2rem] border border-gray-100/50 dark:border-gray-800 p-4 md:p-6 font-mono text-xs md:text-sm text-gray-900 dark:text-white flex justify-between items-center transition-colors shadow-sm"><span className="break-all mr-2">{cmd}</span><div onClick={handleCopy} className="p-2.5 bg-white dark:bg-[#2c2c2e] rounded-xl cursor-pointer transition-colors shrink-0 shadow-sm">{isCopied ? <Check size={16} className="text-gray-900 dark:text-white" /> : <Copy size={16} className="text-gray-400 hover:text-gray-900 dark:hover:text-white" />}</div></div></div>) }
function ArgRow({ flag, desc }: any) { return (<tr className="border-b border-gray-100 dark:border-gray-800/50 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"><td className="px-4 py-3 md:px-6 md:py-4 font-mono text-[10px] md:text-xs text-gray-700 dark:text-gray-300 font-bold whitespace-nowrap">{flag}</td><td className="px-4 py-3 md:px-6 md:py-4 text-gray-600 dark:text-gray-400 text-xs md:text-sm">{desc}</td></tr>) }
function SocialBtn({ icon: Icon, label, href }: any) {
  return (
    <button
      onClick={() => href && window.open(href, '_blank')}
      className="flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-gray-100 dark:bg-white/5 text-gray-900 dark:text-white rounded-full font-bold text-xs md:text-sm hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-sm active:scale-95 border border-transparent cursor-pointer"
    >
      {Icon && <Icon size={18} />} {label}
    </button>
  )
}

export const AboutView = memo(function AboutView() {
  return (
    <div className="space-y-6 md:space-y-8 pb-12">
      <div className="pt-2">
        <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-4">About Sidiktaut</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
          Sidiktaut is a student project that checks a link before you open it. It traces redirects, looks at domain age and the HTTPS certificate, flags lookalike domains, and asks VirusTotal how many engines flagged the link.
        </p>

        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">What it includes</h3>
        <ul className="list-disc pl-5 space-y-2 text-gray-600 dark:text-gray-400 mb-6">
          <li><strong>Web scanner:</strong> scan a link from this website.</li>
          <li><strong>Browser extension:</strong> right-click a link and check it without leaving the page.</li>
          <li><strong>CLI tool:</strong> scan from the terminal and save a text report.</li>
        </ul>

        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Background</h3>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
          The project started as a first semester coursework project. The goal was to learn web development and security APIs by building something people can actually use. A clean result is not a guarantee: no engine flagging a link does not prove the link is safe.
        </p>
      </div>


      <footer className="mt-16 pt-8 border-t border-gray-100 dark:border-gray-800/50 text-center opacity-50 hover:opacity-100 transition-opacity duration-300">
        <p className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">
          &copy; {new Date().getFullYear()} SidikTaut. Built by Yudha & Team.
        </p>
      </footer>
    </div>
  );
});
