"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Lottie from "react-lottie-player";
import loadingSpinner from "@/assets/animations/Loading-Spinner.json";
import { useWorkRecords } from "@/hooks/useUser";
import { useSearchParams } from "next/navigation";

// Interfaces based on API response and existing structure
interface MaterialItem {
  id: number;
  materialName: string;
  unit: string;
  materialCode: string;
  consumedQuantity: string;
}
interface TypeActivity {
  id: number;
  type: string;
  activity: string;
}
interface SiteVisit {
  id: number;
  circle: string;
  totalSpendHours: string;
  project: string;
  siteId: string;
  activity: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface User {
  name: string;
  phone: string;
  designation: string;
  reported_to: {
    name: string;
    avatar: string;
  };
  avatar_initials: string;
  circle: string;
}

interface TimeSummary {
  distance: string;
  signInTime: string;
  signOutTime: string;
  totalWorkingHours: string;
  project: string;
  siteId: string;
  type: string;
  activity: string;
  visitNumber: number;
  note: string;
  workSiteId: number;
}

interface WorkRecord {
  work_site_id: number;
  started_at: string;
  ended_at: string;
  status: string;
  remarks: string;
  total_working_hours: number;
  site_id: string;
  site_name: string;
  project_name: string;
  type: string;
  activity: string;
}

interface ApiResponse {
  code: number;
  message: string;
  data: {
    employee_id: number;
    employee_name: string;
    phone: string | null;
    circle: string;
    designation: string;
    reported_to: { id: number; name: string };
    site: WorkRecord[];
  };
  success: boolean;
}

interface ApproveRequest {
  work_site_id: number;
  employee_id: number;
  status: number;
  remarks: string;
}
interface SiteVisitMock {
  id: number;
  circle: string;
  project: string;
  site: string;

  startTime: string;
  endTime: string;
  totalHours: string;
}
const AttendanceDetail: React.FC = () => {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const params = useParams();
  const employeeId = Number(params?.id);

  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") as string;

  const [materialList, setMaterialList] = useState<MaterialItem[]>([]);
  const [typeActivityList, setTypeActivityList] = useState<TypeActivity[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisit[]>([]);
  const [timeSummary, setTimeSummary] = useState<TimeSummary | null>(null);
  const [user, setUser] = useState<User>({
    name: "Admin",
    phone: "+91 67686-52551",
    designation: "Technical",
    reported_to: {
      name: "Raghav Menon",
      avatar: "/api/placeholder/22/21",
    },
    avatar_initials: "UK",
    circle: "Circle-HP",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [remark, setRemark] = useState<string>(""); // Added state for remark input
  const [activeTab, setActiveTab] = useState<"material" | "type">("material");

  const fetchWorkRecords = async () => {
    if (
      sessionStatus === "loading" ||
      !session ||
      !employeeId ||
      isNaN(employeeId)
    )
      return;
    // const today = new Date().toISOString().split("T")[0];
    console.log("selected datw", selectedDate);

    try {
      // Use the custom hook to fetch work records
      const queryResult = await useWorkRecords(employeeId, selectedDate);
      const apiData = queryResult?.data;

      if (apiData && apiData.success && apiData.code === 200) {
        setUser({
          name: apiData.data.employee_name || "admin",
          phone: apiData.data.phone || "+91 67686-52551",
          designation: apiData.data.designation || "Technical",
          reported_to: {
            name: apiData.data.reported_to
              ? apiData.data.reported_to.name
              : "Raghav Menon",
            avatar: "/api/placeholder/22/21",
          },
          avatar_initials: apiData.data.employee_name
            ? `${apiData.data.employee_name.split(" ")[0][0]}${apiData.data.employee_name.split(" ").slice(-1)[0][0]}`.toUpperCase()
            : "UK",
          circle: apiData.data.circle || "Circle-HP",
        });

        const visits = apiData.data.site.map((record: WorkRecord) => ({
          id: record.work_site_id,
          circle: apiData.data.circle || "Circle-HP",
          totalSpendHours: `${record.total_working_hours.toFixed(2)} Hours`,
          project: record.project_name,
          siteId: record.site_id,
          activity: record.activity,
          startTime: new Date(record.started_at).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
          endTime: new Date(record.ended_at).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }),
          status: record.status,
        }));

        setSiteVisits(visits);

        if (visits.length > 0) {
          const firstRecord = apiData.data.site[0];
          setTimeSummary({
            distance: firstRecord.distance || "",
            signInTime: new Date(firstRecord.started_at).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }
            ),
            signOutTime: new Date(firstRecord.ended_at).toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }
            ),
            totalWorkingHours: `${firstRecord.total_working_hours.toFixed(2)} Hours`,
            project: firstRecord.project_name,
            siteId: firstRecord.site_id,
            type: firstRecord.type,
            activity: firstRecord.activity,
            visitNumber: visits.length,
            note: firstRecord.remarks,
            workSiteId: firstRecord.work_site_id,
          });
        } else {
          setTimeSummary(null);
        }
      } else {
        setSiteVisits([]);
        setTimeSummary(null);
      }
    } catch (error) {
      console.error("Error fetching work records:", error);
      setSiteVisits([]);
      setTimeSummary(null);
    }
  };

  // const handleApproveReject = async (status: number) => {
  //   if (!session || !timeSummary || !employeeId) {
  //     alert("Cannot process request: Missing session or data");
  //     return;
  //   }

  //   const token = session.accessToken;
  //   const requestBody: ApproveRequest = {
  //     work_site_id: timeSummary.workSiteId,
  //     employee_id: employeeId,
  //     status: status,
  //     remarks: remark || "No remarks provided", // Use user-entered remark
  //   };

  //   try {
  //     const response = await fetch(`${BASE_URL}work/approve`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify(requestBody),
  //     });
  //     const data = await response.json();

  //     if (data.success && data.code === 200) {
  //       alert(status === 1 ? "Attendance Approved!" : "Attendance Rejected!");
  //       setRemark(""); // Clear remark input after submission
  //       await fetchWorkRecords();
  //     } else {
  //       alert(
  //         `Failed to ${status === 1 ? "approve" : "reject"} attendance: ${data.message}`
  //       );
  //     }
  //   } catch (error) {
  //     console.error(
  //       `Error ${status === 1 ? "approving" : "rejecting"} attendance:`,
  //       error
  //     );
  //     alert(
  //       `Error ${status === 1 ? "approving" : "rejecting"} attendance. Please try again.`
  //     );
  //   }
  // };

  const fetchMaterialData = () => {
    const mockMaterials: MaterialItem[] = [
      {
        id: 1,
        materialName: "Cable",
        unit: "Meters",
        materialCode: "540078681",
        consumedQuantity: "20 meters",
      },
      {
        id: 2,
        materialName: "Fiber",
        unit: "Meters",
        materialCode: "540078682",
        consumedQuantity: "15 meters",
      },
      {
        id: 3,
        materialName: "Routers",
        unit: "Pcs.",
        materialCode: "540078683",
        consumedQuantity: "2 Pcs.",
      },
      {
        id: 4,
        materialName: "Cable",
        unit: "Meters",
        materialCode: "540078681",
        consumedQuantity: "15 meters",
      },
    ];
    setMaterialList(mockMaterials);
  };

  const fetchTypeActivityData = () => {
    const mockTypeActivity: TypeActivity[] = [
      {
        id: 1,
        type: "Survey",
        activity: "ATP(3), RF(Radio Frequency), LOS",
      },
      {
        id: 2,
        type: "Type 2",
        activity: "ATP(3), RF(Radio Frequency), LOS",
      },
      {
        id: 3,
        type: "Type 3",
        activity: "ATP(3), RF(Radio Frequency), LOS",
      },
      {
        id: 4,
        type: "Type 4",
        activity: "ATP(3), RF(Radio Frequency), LOS",
      },
    ];

    setTypeActivityList(mockTypeActivity);
  };

  const siteVisitsMock: SiteVisitMock[] = [
    {
      id: 1,
      circle: "HP",
      project: "ESM - Tower",
      site: "I-HP-KLLU-ENB-0119",
      startTime: "10:10 PM",
      endTime: "12:10 PM",
      totalHours: "04:00 Hours",
    },
    {
      id: 2,
      circle: "HP",
      project: "ESM - Tower",
      site: "I-HP-KLLU-ENB-0119",

      startTime: "10:10 PM",
      endTime: "12:10 PM",
      totalHours: "04:00 Hours",
    },
  ];

  const timeSummaryMock = {
    site: "I-HP-KLLU-ENB-0119",
    distance: "105 Km",
    signInTime: "09:10 am",
    signOutTime: "05:30 pm",
    totalWorkingHours: "08:40 Hours",
    project: "BSNL-Tower",
    circle: "HP",

    visitNumber: 2,
    status: "Completed",
    note: "Description or remarks by Project Manager",
  };
  const [selectedId, setSelectedId] = useState<number>(siteVisitsMock[0].id);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      await fetchWorkRecords();
      fetchMaterialData();
      fetchTypeActivityData();
      setIsLoading(false);
    };

    if (sessionStatus !== "loading" && session && employeeId) {
      fetchData();
    }
  }, [session, sessionStatus, employeeId]);

  const handleApprove = () => {
    //handleApproveReject(1);
  };

  const handleReject = () => {
    //handleApproveReject(2);
  };
  const Loader = () => (
    <div className="absolute inset-0 bg-white flex items-center justify-center z-50">
      <Lottie
        animationData={loadingSpinner}
        play
        loop
        style={{ width: 150, height: 150 }}
      />
    </div>
  );
  if (sessionStatus === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader />{" "}
      </div>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <div className="flex items-center justify-center h-screen">
        Please log in.
      </div>
    );
  }

  return (
    <div className="container mx-auto bg-white dark:bg-gray-900 ">
      <div className="flex justify-between items-center mb-1 mt-[-6px]">
        <div className="flex items-center space-x-2">
          <button className="flex items-center text-xl font-medium bg-transparent border-none outline-none appearance-none cursor-pointer text-black">
            <span>Attendance Record</span>
            <svg
              className="w-4 h-4 text-gray-600 ml-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        <div className="relative main-menu">
          <button className="px-1.5 py-1 flex bg-[#FAFAFA] items-center justify-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-700">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="border border-[#e3e3e3]  mb-1 ">
        <div className="flex justify-between px-2">
          <div className="flex flex-col py-2">
            <div className="flex items-start gap-3">
              <div className="w-13 h-13 bg-[rgba(100,121,171,0.19)] rounded-full flex items-center justify-center text-xl font-semibold text-[rgba(7, 28, 80, 0.44)] ">
                {user.avatar_initials}
              </div>
              <div>
                <h4 className="text-md font-semibold text-[#071C50] mb-2 mt-1">
                  {user.name}
                </h4>
                <p className="text-[rgba(7, 28, 80, 0.5)] text-xs mt-1 ">
                  {user.phone}
                </p>
              </div>
            </div>
            <div className="flex gap-4 mt-2">
              <a
                href="#"
                className="text-[#7d9be7] font-semibold text-sm underline"
              >
                Edit
              </a>
              <a href="#" className="text-[#7d9be7] font-semibold text-sm">
                {user.circle}
              </a>
            </div>
          </div>

          <div className="flex flex-col text-[#071c50] py-0.5 pl-8 border-l border-[#e5edf9]">
            <h4 className="text-md font-medium mb-0.5">Current Status</h4>
            <div className="space-y-1">
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Designation
                </span>
                <span className="text-xs font-medium">{user.designation}</span>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">
                  Reported to
                </span>
                <div className="flex items-center gap-0.5">
                  <div className="w-5 h-5 bg-gray-300 rounded-full overflow-hidden">
                    <img
                      src={user.reported_to.avatar}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-medium">
                    {user.reported_to.name}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-[120px_1fr] items-center">
                <span className="text-sm font-normal opacity-50">Date</span>
                <span className="text-xs font-medium opacity-50">
                  📅 {selectedDate || new Date().toLocaleDateString("en-GB")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" px-2 py-1 border border-[#e3e3e3]  bg-white  ">
        <h3 className="text-md font-semibold text-[#071C50] mb-1">
          Shift Details
        </h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <div className=" border border-[#e3e3e3] p-2 mb-1">
              <div className=" p-1 ">
                <h4 className="text-sm font-semibold text-black">
                  Sites Visit Today
                </h4>
              </div>
              {/* {siteVisits.map((visit, index) => (
                <div key={visit.id} className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="bg-gray-800 text-white px-2 py-1 rounded-full text-sm font-medium w-6 h-6 flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-orange-500 font-medium text-sm">
                      {visit.circle}
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-4 text-sm">
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">
                        Total Spend Hours
                      </div>
                      <div className="font-medium text-gray-900">
                        {visit.totalSpendHours}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">Project</div>
                      <div className="font-medium text-gray-900">
                        {visit.project}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">Site ID</div>
                      <div className="font-medium text-gray-900">
                        {visit.siteId}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">Activity</div>
                      <div className="font-medium text-gray-900">
                        {visit.activity}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">
                        Start Time
                      </div>
                      <div className="font-medium text-gray-900">
                        {visit.startTime}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">End Time</div>
                      <div className="font-medium text-gray-900">
                        {visit.endTime}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1 text-xs">Status</div>
                      <div
                        className={`font-medium ${visit.status === "COMPLETED" ? "text-green-600" : "text-yellow-600"}`}
                      >
                        {visit.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))} */}

              {siteVisitsMock.map((visit) => (
                <div
                  key={visit.id}
                  onClick={() => setSelectedId(visit.id)}
                  className={`mb-3 py-3 px-2 rounded-md cursor-pointer transition-all duration-200 border border-[#e3e3e3]
            ${
              selectedId === visit.id
                ? "bg-gray-50 shadow-[0px_4px_4px_0px_#5A5A5A40]"
                : "bg-white shadow-[0px_4px_4px_0px_#5A5A5A40]"
            }`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <span className=" text-black px-2 py-1 border bg-white rounded-full text-xs font-medium w-6 h-6 flex items-center justify-center">
                      {visit.id}
                    </span>
                    <span className="text-[#E97D29] font-medium text-xs">
                      {visit.site}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-black">
                    <div className="ml-9">
                      <div className="mb-1 text-xs font-normal whitespace-nowrap">
                        Total Spend Hours
                      </div>
                      <div className="font-light text-xs whitespace-nowrap">
                        {visit.totalHours}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">Project</div>
                      <div className="font-light text-xs">{visit.project}</div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">Circle</div>
                      <div className="font-light text-xs">{visit.circle}</div>
                    </div>

                    <div>
                      <div className="mb-1 text-xs font-normal">Start Time</div>
                      <div className="font-light text-xs">
                        {visit.startTime}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-normal">End Time</div>
                      <div className="font-light text-xs">{visit.endTime}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-[#e3e3e3] px-2 py-3">
              {/* Tabs */}
              <div className="flex space-x-6">
                <button
                  onClick={() => setActiveTab("material")}
                  className={`relative pb-1 text-sm font-semibold transition-colors ${
                    activeTab === "material"
                      ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Material List
                </button>

                <button
                  onClick={() => setActiveTab("type")}
                  className={`relative pb-1 text-sm font-semibold transition-colors ${
                    activeTab === "type"
                      ? "text-black font-normal after:absolute after:bottom-[1px] after:left-0 after:w-full after:h-[1px] after:bg-[#E97D29]"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  Type/Activity
                </button>
              </div>

              {/* Description */}
              <p className="text-sm text-black mb-2 mx-1 mt-2">
                Description from the employee or user regarding the material use
                will mention in this place.
              </p>

              {/* Conditional Rendering */}
              {activeTab === "material" ? (
                <div>
                  <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1">
                    <thead className="bg-[#F4F8FB]">
                      <tr>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Sr.No.
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Material Name
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Unit
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Material Code
                        </th>
                        <th className="px-2 text-left text-xs font-medium text-gray-500">
                          Consumed Quantity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {materialList.map((item, index) => (
                        <tr
                          key={item.id}
                          className="bg-white border-b border-[#e3e3e3] hover:bg-gray-50 text-xs transition-colors duration-200"
                        >
                          <td className="px-2 text-gray-600">{index + 1}</td>
                          <td className="px-2 text-gray-600">
                            {item.materialName}
                          </td>
                          <td className="px-2 text-gray-600">{item.unit}</td>
                          <td className="px-2 text-gray-600">
                            {item.materialCode}
                          </td>
                          <td className="px-2 text-gray-600">
                            {item.consumedQuantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>
                  <table className="w-full [&>thead>tr>th]:py-2 [&>tbody>tr>td]:py-2 mx-1">
                    <thead className="bg-[#F4F8FB]">
                      <tr>
                        <th className="px-12 text-left text-xs font-medium text-gray-500">
                          Sr.No.
                        </th>
                        <th className="px-12 text-left text-xs font-medium text-gray-500">
                          Type
                        </th>
                        <th className="px-12 text-left text-xs font-medium text-gray-500">
                          Activity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {typeActivityList.map((item, index) => (
                        <tr
                          key={item.id}
                          className="bg-white border-b border-[#e3e3e3] hover:bg-gray-50 text-xs transition-colors duration-200"
                        >
                          <td className="px-12 text-gray-600">{index + 1}</td>
                          <td className="px-12 text-gray-600">{item.type}</td>
                          <td className="px-12 text-gray-600">
                            {item.activity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="w-96">
            <div className="mb-2">
              <div className="w-full h-40 bg-green-100 border border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                <img
                  src="/api/placeholder/400/256"
                  alt="Map"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {timeSummaryMock ? (
              <div className="bg-white border border-gray-200 rounded-md py-2">
                <div className="flex justify-between items-center mx-2">
                  <h4 className=" font-normal text-black text-xs">
                    Time Summary
                  </h4>
                  <span className="text-[#E97D29] font-normal  text-xs ">
                    {timeSummaryMock.site}
                  </span>
                </div>

                <div className="mb-2 mx-2">
                  <span className="text-[14px] font-medium text-black">
                    {timeSummaryMock.distance}
                  </span>
                  <span className="text-[#777777] ml-2 text-xs">- today</span>
                </div>

                <div className="space-y-1 mb-1 border-t border-[#E5EDF9]">
                  <div className="flex justify-between items-center border-b border-[#E5EDF9] py-1 px-2">
                    <span className="flex items-center text-xs text-black font-normal">
                      <svg
                        className="w-4 h-4 mr-2 text-[#167BE3]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Sign In Time
                    </span>
                    <span className="text-xs text-black font-normal">
                      {timeSummaryMock.signInTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center px-2 py-1 border-b border-[#E5EDF9]">
                    <span className="flex items-center text-xs text-black font-normal">
                      <svg
                        className="w-4 h-4 mr-2 text-[#167BE3]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M17 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zM9.707 6.293a1 1 0 010 1.414L11.414 9H3a1 1 0 110 2h8.414l-1.707 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 00-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Sign Out Time
                    </span>
                    <span className="text-xs text-black font-normal">
                      {timeSummaryMock.signOutTime}
                    </span>
                  </div>
                </div>

                <div className="  pb-1">
                  <h5 className="text-xs font-medium text-black mb-1 mx-2">
                    Details
                  </h5>
                  <div className="space-y-1 text-xs mx-2">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Total Working Hours</span>
                      <span className="text-black">
                        {timeSummaryMock.totalWorkingHours}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Project</span>
                      <span className="text-black">
                        {timeSummaryMock.project}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Site ID</span>
                      <span className="text-black">
                        {timeSummaryMock.circle}
                      </span>
                    </div>

                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Visit Number</span>
                      <span className="text-black">
                        {timeSummaryMock.visitNumber}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-black">Status</span>
                      <span className="text-black">
                        {timeSummaryMock.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mb-1 px-2 border-b border-[#E5EDF9] pb-1 ">
                  <p className="text-xs text-black">
                    Remarks: {timeSummaryMock.note}
                  </p>
                </div>

                <div className="mb-2 border-b border-[#E5EDF9] ">
                  <div className="flex justify-between items-center text-xs mx-2 mb-1">
                    <span className="text-black">Status</span>
                    <span className="text-[#57A566]">Approved</span>
                  </div>
                  <div className="px-2">
                    <textarea
                      id="remark"
                      value={remark}
                      onChange={(e) => setRemark(e.target.value)}
                      className="w-full p-2 border border-[#E5EDF9] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={2}
                      placeholder="Remark by DH"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mx-2">
                  <button
                    onClick={handleApprove}
                    className="px-3 py-1 text-xs font-medium text-white bg-[#57A566] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={handleReject}
                    className="px-4.5 py-1 text-xs font-medium text-white bg-[#E74242] border border-transparent rounded-md hover:bg-[#1763D0] focus:outline-none focus:ring-offset-2 focus:ring-[#1763D0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="text-base font-semibold text-gray-900 mb-4">
                  Time Summary
                </h4>
                <p className="text-sm text-gray-600">
                  No work records available for today.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceDetail;
