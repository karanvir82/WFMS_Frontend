import { ReimbursementRow } from "@/types/Reburisment";

const reimbursementData: ReimbursementRow[] = [
  {
    srNo: 1,
    expenseType: "Travel",
    amount: 200,
    remarks: "Remark 1",
    pmApprovedAmount: 200,
    pmRemarks: "Remarks by PM",
    dhApprovedAmount: 200,
    dhRemarks: "Remarks by DH",
  },
  {
    srNo: 2,
    expenseType: "DA",
    amount: null,
    remarks: "",
    pmApprovedAmount: null,
    pmRemarks: "",
    dhApprovedAmount: 300,
    dhRemarks: "Remarks by DH",
  },
  {
    srNo: 3,
    expenseType: "Hotel",
    amount: 700,
    remarks: "Remark 1",
    pmApprovedAmount: 500,
    pmRemarks: "Remarks by PM",
    dhApprovedAmount: 500,
    dhRemarks: "Remarks by DH",
  },
];
export default reimbursementData;