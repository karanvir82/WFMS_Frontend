import { WccRecord, WccTableItem } from "../types/wcc.types";

export const transformWccData = (records: WccRecord[]): WccTableItem[] => {
  return records.map((item) => ({
    id: item.wcc_id,
wcc_bundle_id:item.wcc_bundle_id,
    date: item.date,
    site_id: item.site.site_id,
    site_name: item.site.site_name,

    sign_completion_date: item.wcc_sign_completion_dt,
    work_done: item.work_done,

    wcc_submit_date: item.wcc_submit_date,
    wcc_receive_date: item.wcc_recieve_date,

    wcc_status: item.wcc_status.label,
    wcc_status_code:item.wcc_status.code,
   work_site_id:item.site.work_site_id,
    wcc_no: item.wcc_no,
    wcc_receiving_amt: item.wcc_recieving_amt,

    remarks: item.remarks,
   invoice_no: item.invoice.invoice_no ?? "",
  }));
};
