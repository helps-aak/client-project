
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StepProgress from "../components/StepProgress";
import Swal from "sweetalert2";
import { api } from "../lib/axios";
import {
  MapPin,
  Building2,
  CreditCard,
  Landmark,
  Hash,
  Navigation,
  FileText,
  Copy,
} from "lucide-react";

export default function StatusDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(() => {
    const saved = sessionStorage.getItem("applicationData");
    return saved ? JSON.parse(saved) : null;
  });

  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bankLoading, setBankLoading] = useState(true);

  // Fetch latest application and shipment data
  useEffect(() => {
    const fetchLatestStatus = async () => {
      if (!data) {
        navigate("/status");
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Login Successfully!",
        text: data.fullName,
      });

      try {
        const response = await api.post("/user/checkapplication", {
          approval: data.approvalNumber,
          mobile: data.mobile,
        });

        const updatedData = response.data;

        setData(updatedData);

        sessionStorage.setItem(
          "applicationData",
          JSON.stringify(updatedData)
        );
      } catch (error) {
        console.error("Status fetch error:", error);

        Swal.fire(
          "Error",
          error.response?.data?.message || "Unable to fetch latest status",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLatestStatus();
  }, []);

  // Fetch latest bank details
  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const response = await api.get("/bank");

        const bankData = response.data;

        const bankList = Array.isArray(bankData)
          ? bankData
          : bankData.banks || bankData.data || [];

        setBanks(bankList);
      } catch (error) {
        console.error("Bank details fetch error:", error);
        setBanks([]);
      } finally {
        setBankLoading(false);
      }
    };

    fetchBanks();
  }, []);

  // Copy bank details
  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(String(value));

      Swal.fire({
        icon: "success",
        title: "Copied!",
        text: "Details copied successfully.",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire("Error", "Unable to copy details", "error");
    }
  };

  // PDF Download
  const handlePdfDownload = async () => {
    if (!data?.approvalPdf) {
      Swal.fire("Error", "Approval PDF not available", "error");
      return;
    }

    try {
      const response = await fetch(data.approvalPdf);

      if (!response.ok) {
        throw new Error("Failed to download PDF");
      }

      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error("Downloaded file is empty");
      }

      const pdfBlob = new Blob([blob], {
        type: "application/pdf",
      });

      const downloadUrl = URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Approval_${data.approvalNumber}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 1000);
    } catch (error) {
      console.error("PDF download error:", error);

      Swal.fire(
        "Download Failed",
        "PDF download nahi ho payi. Please try again.",
        "error"
      );
    }
  };

  if (!data || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600 font-semibold">
          Loading application details...
        </p>
      </div>
    );
  }

  const mapLocation = `${data.location || data.city || ""}, ${data.city || ""}, ${data.state || ""}`;

  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    mapLocation
  )}&output=embed`;

  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapLocation
  )}`;

  return (
    <div className="min-h-screen bg-slate-100 px-3 sm:px-5 py-6 sm:py-10">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Application Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">
                Welcome to your dashboard
              </p>

              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 break-words">
                {data.fullName}
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                Application No:
                <span className="font-semibold text-green-600 ml-2">
                  {data.approvalNumber}
                </span>
              </p>
            </div>

            <span className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-semibold w-fit">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              {data.status}
            </span>
          </div>
        </div>

        {/* Application Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 sm:px-7 py-5 border-b bg-slate-50">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">
              Application Details
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Your submitted application information
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4">
            <InfoCard
              label="Application Number"
              value={data.approvalNumber}
            />

            <InfoCard
              label="Document Number"
              value={data.documentNo || "N/A"}
            />

            <InfoCard
              label="Application Name"
              value={data.fullName}
            />

            <InfoCard
              label="Father / Husband Name"
              value={data.fatherName || "N/A"}
            />

            <InfoCard
              label="Email Address"
              value={data.email || "N/A"}
            />

            <InfoCard
              label="Mobile Number"
              value={data.mobile}
            />

            <InfoCard
              label="Pin Code"
              value={data.pincode || "N/A"}
            />

            <InfoCard
              label="State"
              value={data.state || "N/A"}
            />

            <InfoCard
              label="Franchise Type"
              value={data.franchiseType || "N/A"}
            />

            <InfoCard
              label="Application Status"
              value={
                <span className="text-green-600 font-semibold">
                  {data.status}
                </span>
              }
            />
          </div>

          {/* Approved Location */}
          <div className="border-t border-gray-100 bg-green-50/50 px-5 sm:px-7 py-5">
            <div className="flex items-start gap-3">
              <div className="bg-green-100 p-2 rounded-lg text-green-700">
                <MapPin size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-gray-500 mb-1">
                  Approved Location
                </p>

                <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">
                  {data.location || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 sm:px-7 py-5 border-b bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 text-blue-700 p-2.5 rounded-xl">
                <Landmark size={22} />
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                  Bank Account Details
                </h2>

                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Fashnear Technologies Private Limited
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {bankLoading ? (
              <div className="text-center py-8 text-gray-500">
                Loading bank details...
              </div>
            ) : banks.length > 0 ? (
              <div className="space-y-4">
                {banks.map((bank) => (
                  <div
                    key={bank._id}
                    className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                  >
                    {/* Bank Header */}
                    <div className="bg-gradient-to-r from-blue-900 to-blue-700 p-4 text-white">
                      <div className="flex items-center gap-3">
                        <div className="bg-white/15 p-2.5 rounded-lg shrink-0">
                          <Building2 size={23} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-blue-100">
                            Bank Name
                          </p>

                          <h3 className="font-bold text-base sm:text-lg break-words">
                            {bank.bankName}
                          </h3>
                        </div>
                      </div>
                    </div>

                    {/* Bank Information - Full Width */}
                    <div className="p-4 sm:p-5 divide-y divide-gray-100">
                      <BankInfo
                        icon={<CreditCard size={17} />}
                        label="Account Number"
                        value={bank.bankAccount}
                        onCopy={handleCopy}
                      />

                      <BankInfo
                        icon={<Hash size={17} />}
                        label="IFSC Code"
                        value={bank.ifsc}
                        onCopy={handleCopy}
                      />

                      <BankInfo
                        icon={<MapPin size={17} />}
                        label="Branch Name"
                        value={bank.branch}
                        onCopy={handleCopy}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No bank details available.
              </div>
            )}
          </div>
        </div>

        {/* Approval Letter */}
        <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-xl text-white">
              <FileText size={25} />
            </div>

            <div>
              <h3 className="text-white font-semibold">
                Approval Letter
              </h3>

              <p className="text-gray-400 text-xs sm:text-sm mt-1">
                Download your application approval document
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePdfDownload}
            className="w-full sm:w-auto bg-yellow-400 hover:bg-yellow-500 text-black px-6 py-3 rounded-xl font-semibold text-sm transition"
          >
            Download PDF
          </button>
        </div>

        {/* Shipment Progress */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-7">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
            Shipment Progress
          </h2>

          <p className="text-sm text-gray-500 mb-5">
            Track the progress of your shipment
          </p>

          {data.shipment ? (
            <>
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-500 mb-1">
                  Tracking ID
                </p>

                <p className="font-bold text-green-700 break-all">
                  {data.shipment.trackingId}
                </p>
              </div>

              <div className="overflow-x-auto pb-3">
                <StepProgress status={data.shipment.status} />
              </div>
            </>
          ) : (
            <p className="text-gray-500 bg-gray-50 p-4 rounded-xl">
              Shipment information not available.
            </p>
          )}
        </div>

        {/* Modern Google Map */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-red-50 text-red-600 p-3 rounded-xl">
                  <MapPin size={23} />
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    Approved Location
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    View your approved franchise location
                  </p>
                </div>
              </div>

              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 rounded-xl text-sm font-semibold transition"
              >
                <Navigation size={17} />
                Open in Google Maps
              </a>
            </div>

            <div className="mt-5 bg-gray-50 rounded-xl p-3 sm:p-4 flex items-center gap-3">
              <MapPin size={19} className="text-red-500 shrink-0" />

              <p className="text-sm font-medium text-gray-700 break-words">
                {mapLocation}
              </p>
            </div>
          </div>

          <div className="h-64 sm:h-80 lg:h-96 bg-gray-100">
            <iframe
              title="Approved Location Map"
              className="w-full h-full border-0"
              src={mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

      </div>
    </div>
  );
}

// Application Information Card
function InfoCard({ label, value }) {
  return (
    <div className="px-5 sm:px-7 py-4 border-b border-gray-100 min-w-0">
      <p className="text-xs sm:text-sm text-gray-500 mb-1.5">
        {label}
      </p>

      <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">
        {value || "N/A"}
      </p>
    </div>
  );
}

// Bank Information
function BankInfo({ icon, label, value, onCopy }) {
  return (
    <div className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0 min-w-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="bg-blue-50 text-blue-700 p-2 rounded-lg shrink-0">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs text-gray-500 mb-1">
            {label}
          </p>

          <p className="text-sm font-semibold text-gray-800 break-all">
            {value || "N/A"}
          </p>
        </div>
      </div>

      {value && (
        <button
          type="button"
          onClick={() => onCopy(value)}
          title={`Copy ${label}`}
          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition shrink-0"
        >
          <Copy size={17} />
        </button>
      )}
    </div>
  );
}
