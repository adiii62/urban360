import { Language } from '../types';

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    // Nav items
    nav_map: 'GIS Command Map',
    nav_registry: 'Asset Registry',
    nav_work_orders: 'Work Orders & Dispatch',
    nav_complaints: 'Citizen Service Desk',
    nav_field_survey: 'Field Survey Mode',
    nav_analytics: 'Pilot Impact & Baseline',
    nav_approvals: 'Commissioner Approvals',
    nav_settings: 'Admin & Configuration',
    nav_import_history: 'Import History & Rollback',

    // App header & status
    app_title: 'Urban360',
    app_subtitle: 'Raigarh Municipal Command & Control',
    pilot_badge: 'PILOT: WARD 01–04 • LIVE SYNC',
    cmd_search_placeholder: 'Search Ward, Asset Code, Street, Ticket ID (Cmd+K)...',
    export_council_report: 'Export Council Report',
    export_excel: 'Council Executive Excel (.xlsx)',
    export_pdf: 'Council Meeting Brief (.pdf)',

    // Roles
    role_commissioner: 'Municipal Commissioner',
    role_town_planner: 'Chief Town Planner',
    role_field_engineer: 'Ward Field Engineer',
    role_citizen_helpdesk: 'Citizen Helpdesk Officer',
    role_citizen: 'Citizen Public Portal',

    // Conditions
    cond_good: 'Good',
    cond_fair: 'Fair',
    cond_critical: 'Critical',

    // Statuses
    status_submitted: 'Submitted',
    status_under_review: 'Under Review',
    status_work_order_created: 'Work Order Created',
    status_resolved: 'Resolved',
    status_pending_approval: 'Pending Approval',
    status_assigned: 'Assigned',
    status_in_progress: 'In Progress',
    status_approved: 'Approved',
    status_rejected: 'Revision Requested',

    // Common actions
    action_dispatch_wo: '+ Dispatch Work Order',
    action_verify_asset: 'Verify Asset',
    action_bulk_verify: 'Bulk Verify Selected',
    action_export_csv: 'Export CSV',
    action_import_records: 'Import Municipal Records',
    action_rollback_batch: 'Rollback Batch',
    action_approve: 'Approve Work Order',
    action_reject: 'Request Revision',
    action_reset_demo: 'Reset Pilot Demo Data',
    action_save_settings: 'Save System Settings',

    // Map & Layers
    layer_ward_boundaries: 'Ward Boundaries',
    layer_land_use: 'Land-Use Zoning',
    layer_housing_societies: 'Housing Societies & RWAs',
    layer_assets: 'Public Assets',
    layer_complaints: 'Citizen Grievances',
    layer_service_gap_buffer: 'Service-Gap Buffers',
    buffer_radius: 'Buffer Radius',
    ward_ranking_matrix: 'Ward Performance Matrix',

    // KPI Titles
    kpi_open_critical: 'Open Critical Assets',
    kpi_overdue_grievances: 'Overdue Grievances',
    kpi_sla_compliance: 'SLA Compliance',
    kpi_budget_utilized: 'Budget Utilized',
    kpi_today_assigned: "Today's Work Orders",
    kpi_overdue_tasks: 'Overdue Field Tasks',
    kpi_pending_verification: 'Assets Pending Audit',
    kpi_completed_week: 'Resolved This Week',
    kpi_unplanned_coverage: 'Unplanned Zone Coverage',
    kpi_service_gap_pop: 'Service-Gap Population',
    kpi_open_citizen_tickets: 'Open Citizen Tickets',
    kpi_avg_response_time: 'Avg First-Response'
  },
  hi: {
    // Nav items
    nav_map: 'जीआईएस कमांड मैप',
    nav_registry: 'परिसंपत्ति रजिस्ट्री',
    nav_work_orders: 'कार्य आदेश एवं प्रेषण',
    nav_complaints: 'नागरिक सेवा केंद्र',
    nav_field_survey: 'क्षेत्र सर्वेक्षण मोड',
    nav_analytics: 'पायलट प्रभाव एवं बेसलाइन',
    nav_approvals: 'आयुक्त अनुमोदन कतार',
    nav_settings: 'प्रशासन एवं विन्यास',
    nav_import_history: 'आयात इतिहास एवं रोलबैक',

    // App header & status
    app_title: 'अर्बन360',
    app_subtitle: 'रायगढ़ नगर पालिक निगम कमान केंद्र',
    pilot_badge: 'पायलट: वार्ड 01–04 • लाइव सिंक',
    cmd_search_placeholder: 'वार्ड, संपत्ति कोड, सड़क, शिकायत संख्या खोजें (Cmd+K)...',
    export_council_report: 'परिषद रिपोर्ट निर्यात करें',
    export_excel: 'परिषद कार्यपालिका एक्सेल (.xlsx)',
    export_pdf: 'परिषद बैठक संक्षिप्त रिपोर्ट (.pdf)',

    // Roles
    role_commissioner: 'नगर पालिक निगम आयुक्त',
    role_town_planner: 'मुख्य नगर नियोजक',
    role_field_engineer: 'वार्ड क्षेत्र अभियंता',
    role_citizen_helpdesk: 'नागरिक सहायता अधिकारी',
    role_citizen: 'नागरिक सार्वजनिक पोर्टल',

    // Conditions
    cond_good: 'उत्कृष्ट (Good)',
    cond_fair: 'सामान्य (Fair)',
    cond_critical: 'गंभीर (Critical)',

    // Statuses
    status_submitted: 'दर्ज (Submitted)',
    status_under_review: 'समीक्षाधीन (Under Review)',
    status_work_order_created: 'कार्य आदेश जारी',
    status_resolved: 'निराकृत (Resolved)',
    status_pending_approval: 'अनुमोदन लंबित',
    status_assigned: 'आबंटित (Assigned)',
    status_in_progress: 'प्रगति पर (In Progress)',
    status_approved: 'स्वीकृत (Approved)',
    status_rejected: 'संशोधन अपेक्षित',

    // Common actions
    action_dispatch_wo: '+ कार्य आदेश जारी करें',
    action_verify_asset: 'सत्यापित करें',
    action_bulk_verify: 'चयनित संपत्तियां सत्यापित करें',
    action_export_csv: 'सीएसवी निर्यात',
    action_import_records: 'नगर पालिका रिकॉर्ड आयात करें',
    action_rollback_batch: 'बैच रोलबैक करें',
    action_approve: 'कार्य आदेश अनुमोदित करें',
    action_reject: 'संशोधन मांगें',
    action_reset_demo: 'पायलट डेमो डेटा रीसेट करें',
    action_save_settings: 'सिस्टम सेटिंग्स सहेजें',

    // Map & Layers
    layer_ward_boundaries: 'वार्ड सीमाएं',
    layer_land_use: 'भू-उपयोग ज़ोनिंग',
    layer_housing_societies: 'हाउसिंग सोसायटियां एवं आरडब्ल्यूए',
    layer_assets: 'सार्वजनिक परिसंपत्तियां',
    layer_complaints: 'नागरिक शिकायतें',
    layer_service_gap_buffer: 'सेवा-अंतर बफर दायरा',
    buffer_radius: 'बफर त्रिज्या',
    ward_ranking_matrix: 'वार्ड प्रदर्शन तालिका',

    // KPI Titles
    kpi_open_critical: 'गंभीर परिसंपत्तियां',
    kpi_overdue_grievances: 'समय सीमा पार शिकायतें',
    kpi_sla_compliance: 'एसएलए अनुपालन दर',
    kpi_budget_utilized: 'प्रयुक्त बजट व्यय',
    kpi_today_assigned: 'आज के आबंटित कार्य आदेश',
    kpi_overdue_tasks: 'अतिदेय फील्ड कार्य',
    kpi_pending_verification: 'सत्यापन हेतु लंबित संपत्तियां',
    kpi_completed_week: 'इस सप्ताह पूर्ण कार्य',
    kpi_unplanned_coverage: 'अनियोजित क्षेत्र कवरेज',
    kpi_service_gap_pop: 'सेवा-अंतर प्रभावित आबादी',
    kpi_open_citizen_tickets: 'लंबित नागरिक शिकायतें',
    kpi_avg_response_time: 'औसत प्रथम प्रतिक्रिया'
  }
};

export function t(key: string, lang: Language = 'en'): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}
