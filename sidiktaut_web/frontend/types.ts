export interface ScanResponse {
  status?: string;
  message?: string;
  url?: string;
  final_dest?: string;
  original_url?: string;
  redirects?: Array<{
    status: number | string;
    url: string;
  }>;
  malicious: number;
  harmless: number;
  suspicious: number;
  undetected: number;
  total_scans: number;
  // Server reputation score: 100 is clean, lower is worse.
  // The UI shows risk as 100 minus reputation, one score everywhere.
  reputation: number;
  sha256?: string;
  error?: string;
  whois?: {
    age_days: number | string;
    created_date: string;
    registrar: string;
  } | null;
  ssl_info?: {
    valid: boolean;
    issuer: string;
    days_left: number;
  } | null;
  typosquatting?: string | null;
  details?: Array<{
    engine_name: string;
    category: string;
    result: string;
  }>;
}

export interface NavItem {
  id: string;
  label: string;
  icon: any;
  group?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  description: string;
  image: string;
}
