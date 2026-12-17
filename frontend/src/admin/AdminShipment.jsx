import { useEffect, useState } from "react";
import { api } from "../lib/axios";

import {
  Package,
  Pencil,
  Trash2,
  X,
  Truck,
  Building2,
  Plus,
  Save,
  RefreshCw,
} from "lucide-react";

// Shipment Form
const initialForm = {
  status: "Registration",
  location: "",
};

// Bank Form
const initialBankForm = {
  bankName: "",
  bankAccount: "",
  ifsc: "",
  branch: "",
};

// Shipment Status
const shipmentStatuses = [
  "Registration",
  "Agreement",
  "NOC Activated",
  "Visiting Team",
  "Workspace Setup",
];

// Status Colors
const statusStyles = {
  Registration: "bg-yellow-100 text-yellow-800",
  Agreement: "bg-blue-100 text-blue-800",
  "NOC Activated": "bg-indigo-100 text-indigo-800",
  "Visiting Team": "bg-orange-100 text-orange-800",
  "Workspace Setup": "bg-green-100 text-green-800",
};

export default function AdminShipments() {
  // Shipment States
  const [shipments, setShipments] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Bank States
  const [banks, setBanks] = useState([]);
  const [bankForm, setBankForm] = useState(initialBankForm);

  const [editingBankId, setEditingBankId] = useState(null);
  const [bankLoading, setBankLoading] = useState(false);
  const [bankDeletingId, setBankDeletingId] = useState(null);

  // =========================
  // FETCH SHIPMENTS
  // =========================

  const loadShipments = async () => {
    try {
      setLoading(true);

      const res = await api.get("/admin/shipments", {
        headers: { "admin-key": "12345" },
      });

      setShipments(res.data.shipments || []);

    } catch (err) {
      console.error("Load shipments error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to load shipments"
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FETCH BANK DETAILS
  // =========================

  const loadBanks = async () => {
    try {
      const res = await api.get("/bank");

      const bankData =
        res.data.banks ||
        res.data.data ||
        res.data;

      setBanks(
        Array.isArray(bankData) ? bankData : []
      );

    } catch (err) {
      console.error("Load banks error:", err);

      alert(
        err.response?.data?.message ||
        "Failed to load bank details"
      );
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    loadShipments();
    loadBanks();
  }, []);

  // =========================
  // SHIPMENT FUNCTIONS
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Update Shipment
  const saveShipment = async (e) => {
    e.preventDefault();

    if (!editingId) {
      alert("Please select a shipment to update");
      return;
    }

    try {
      setSaving(true);

      await api.put(
        `/admin/shipments/${editingId}`,
        {
          status: form.status,
          location: form.location,
        },
        {
          headers: { "admin-key": "12345" },
        }
      );

      alert("Shipment Status Updated Successfully");

      resetForm();

      await loadShipments();

    } catch (err) {
      console.error("Update shipment error:", err);

      alert(
        err.response?.data?.message ||
        "Error updating shipment"
      );

    } finally {
      setSaving(false);
    }
  };

  // Delete Shipment
  const remove = async (id) => {
    if (!confirm("Are you sure you want to delete this shipment?")) {
      return;
    }

    try {
      setDeletingId(id);

      await api.delete(`/admin/shipments/${id}`, {
        headers: { "admin-key": "12345" },
      });

      setShipments((prev) =>
        prev.filter((s) => s._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      alert("Shipment Deleted Successfully");

    } catch (err) {
      console.error("Delete shipment error:", err);

      alert(
        err.response?.data?.message ||
        "Error deleting shipment"
      );

    } finally {
      setDeletingId(null);
    }
  };

  // Edit Shipment
  const edit = (ship) => {
    setEditingId(ship._id);

    setForm({
      status: ship.status || "Registration",
      location: "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // BANK FUNCTIONS
  // =========================

  // Handle Bank Input
  const handleBankChange = (e) => {
    const { name, value } = e.target;

    setBankForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset Bank Form
  const resetBankForm = () => {
    setBankForm(initialBankForm);
    setEditingBankId(null);
  };

  // Add / Update Bank
  const saveBank = async (e) => {
    e.preventDefault();

    try {
      setBankLoading(true);

      if (editingBankId) {
        await api.put(
          `/bank/update/${editingBankId}`,
          bankForm,
          {
            headers: { "admin-key": "12345" },
          }
        );

        alert("Bank Details Updated Successfully");

      } else {
        await api.post(
          "/bank/add",
          bankForm,
          {
            headers: { "admin-key": "12345" },
          }
        );

        alert("Bank Details Added Successfully");
      }

      resetBankForm();

      await loadBanks();

    } catch (err) {
      console.error("Save bank error:", err);

      alert(
        err.response?.data?.message ||
        "Error saving bank details"
      );

    } finally {
      setBankLoading(false);
    }
  };

  // Edit Bank
  const editBank = (bank) => {
    setEditingBankId(bank._id);

    setBankForm({
      bankName: bank.bankName || "",
      bankAccount: bank.bankAccount || "",
      ifsc: bank.ifsc || "",
      branch: bank.branch || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Bank
  const deleteBank = async (id) => {
    if (!confirm("Are you sure you want to delete this bank account?")) {
      return;
    }

    try {
      setBankDeletingId(id);

      await api.delete(`/bank/delete/${id}`, {
        headers: { "admin-key": "12345" },
      });

      alert("Bank Details Deleted Successfully");

      await loadBanks();

    } catch (err) {
      console.error("Delete bank error:", err);

      alert(
        err.response?.data?.message ||
        "Error deleting bank details"
      );

    } finally {
      setBankDeletingId(null);
    }
  };

  // =========================
  // REUSABLE COMPONENTS
  // =========================

  const StatusBadge = ({ status }) => (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
        statusStyles[status] ||
        "bg-gray-100 text-gray-700"
      }`}
    >
      {status || "Not Set"}
    </span>
  );

  const ActionButtons = ({ shipment }) => (
    <div className="flex gap-2">

      <button
        type="button"
        onClick={() => edit(shipment)}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-100 px-3 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-200 sm:flex-none"
      >
        <Pencil size={16} />
        Edit
      </button>

      <button
        type="button"
        disabled={deletingId === shipment._id}
        onClick={() => remove(shipment._id)}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-100 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-200 disabled:opacity-50 sm:flex-none"
      >
        <Trash2 size={16} />

        {deletingId === shipment._id
          ? "Deleting..."
          : "Delete"}
      </button>

    </div>
  );

  // =========================
  // UI
  // =========================

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-10 sm:pt-24">

      <div className="mx-auto w-full max-w-7xl px-3 sm:px-5 lg:px-8">

        {/* PAGE HEADER */}

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2">

              <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
                <Truck size={24} />
              </div>

              <span className="text-sm font-semibold text-blue-700">
                ADMIN DASHBOARD
              </span>

            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Manage Shipments & Bank Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage shipment progress and company bank accounts.
            </p>

          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <Package size={22} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Total Shipments
              </p>

              <p className="text-xl font-bold text-slate-900">
                {shipments.length}
              </p>
            </div>

          </div>

        </div>

        {/* ================================= */}
        {/* BANK DETAILS MANAGEMENT */}
        {/* ================================= */}

        <section className="mb-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Bank Header */}

          <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-green-100 p-3 text-green-700">
                <Building2 size={24} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Bank Details Management
                </h2>

                <p className="text-sm text-slate-500">
                  Manage company bank accounts.
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={loadBanks}
              className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-100"
              title="Refresh Banks"
            >
              <RefreshCw size={18} />
            </button>

          </div>

          {/* Bank Form */}

          <form onSubmit={saveBank} className="p-5">

            <h3 className="mb-4 font-semibold text-slate-800">
              {editingBankId
                ? "Update Bank Account"
                : "Add New Bank Account"}
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Bank Name
                </label>

                <input
                  type="text"
                  name="bankName"
                  placeholder="Enter bank name"
                  value={bankForm.bankName}
                  onChange={handleBankChange}
                  required
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Account Number
                </label>

                <input
                  type="text"
                  name="bankAccount"
                  placeholder="Enter account number"
                  value={bankForm.bankAccount}
                  onChange={handleBankChange}
                  required
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  IFSC Code
                </label>

                <input
                  type="text"
                  name="ifsc"
                  placeholder="Enter IFSC code"
                  value={bankForm.ifsc}
                  onChange={handleBankChange}
                  required
                  className="w-full rounded-lg border border-slate-300 p-3 uppercase outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Branch Name
                </label>

                <input
                  type="text"
                  name="branch"
                  placeholder="Enter branch name"
                  value={bankForm.branch}
                  onChange={handleBankChange}
                  required
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-green-500"
                />
              </div>

            </div>

            {/* Bank Buttons */}

            <div className="mt-5 flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={bankLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
              >
                {editingBankId
                  ? <Save size={18} />
                  : <Plus size={18} />}

                {bankLoading
                  ? "Saving..."
                  : editingBankId
                  ? "Update Bank"
                  : "Add Bank"}
              </button>

              {editingBankId && (
                <button
                  type="button"
                  onClick={resetBankForm}
                  disabled={bankLoading}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <X size={18} />
                  Cancel
                </button>
              )}

            </div>

          </form>

          {/* Bank List */}

          <div className="border-t border-slate-200 p-5">

            <h3 className="mb-4 text-lg font-bold text-slate-900">
              All Bank Accounts ({banks.length})
            </h3>

            {banks.length === 0 ? (

              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">

                <Building2
                  size={32}
                  className="mx-auto mb-3 text-slate-400"
                />

                <p className="font-semibold text-slate-700">
                  No Bank Accounts Found
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Add your first bank account using the form above.
                </p>

              </div>

            ) : (

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                {banks.map((bank) => (

                  <div
                    key={bank._id}
                    className="rounded-xl border border-slate-200 p-4 transition hover:shadow-md"
                  >

                    <div className="mb-4 flex items-center gap-3">

                      <div className="rounded-lg bg-green-100 p-3 text-green-700">
                        <Building2 size={22} />
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900">
                          {bank.bankName}
                        </h4>

                        <p className="text-xs text-slate-500">
                          Bank Account
                        </p>
                      </div>

                    </div>

                    <div className="space-y-2 text-sm">

                      <div className="flex flex-wrap justify-between gap-2">
                        <span className="text-slate-500">
                          Account Number
                        </span>

                        <span className="break-all font-semibold text-slate-800">
                          {bank.bankAccount}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">
                          IFSC Code
                        </span>

                        <span className="font-semibold text-slate-800">
                          {bank.ifsc}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">
                          Branch
                        </span>

                        <span className="text-right font-semibold text-slate-800">
                          {bank.branch}
                        </span>
                      </div>

                    </div>

                    <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">

                      <button
                        type="button"
                        onClick={() => editBank(bank)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-100 px-3 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-200"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={bankDeletingId === bank._id}
                        onClick={() => deleteBank(bank._id)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-100 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:opacity-50"
                      >
                        <Trash2 size={16} />

                        {bankDeletingId === bank._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </section>

        {/* ================================= */}
        {/* UPDATE SHIPMENT FORM */}
        {/* ================================= */}

        {editingId && (

          <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">

              <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                <Pencil size={20} />
              </div>

              <div className="min-w-0 flex-1">

                <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                  Update Shipment Progress
                </h2>

                <p className="text-xs text-slate-500 sm:text-sm">
                  Update status and current location.
                </p>

              </div>

              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
              >
                <X size={16} />
                Cancel
              </button>

            </div>

            <form onSubmit={saveShipment} className="p-4 sm:p-6">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>

                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Shipment Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >

                    {shipmentStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}

                  </select>

                </div>

                <div>

                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Current Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    placeholder="Enter current location"
                    value={form.location}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >

                  <Pencil size={17} />

                  {saving
                    ? "Updating..."
                    : "Update Shipment"}

                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

              </div>

            </form>

          </section>

        )}

        {/* ================================= */}
        {/* ALL SHIPMENTS */}
        {/* ================================= */}

        <div className="mb-4 flex items-center justify-between gap-3">

          <div>

            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              All Shipments
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              View and manage shipment records.
            </p>

          </div>

          <button
            type="button"
            onClick={loadShipments}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />

            {loading ? "Loading..." : "Refresh"}
          </button>

        </div>

        {/* SHIPMENT LOADING */}

        {loading && shipments.length === 0 ? (

          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
              Loading shipments...
            </p>
          </div>

        ) : shipments.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">

            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Package size={28} />
            </div>

            <h3 className="text-lg font-semibold text-slate-800">
              No Shipments Found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Approved applications will automatically create shipments.
            </p>

          </div>

        ) : (

          <>

            {/* MOBILE CARDS */}

            <div className="grid grid-cols-1 gap-4 md:hidden">

              {shipments.map((s) => (

                <article
                  key={s._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >

                  <div className="flex items-start gap-3 border-b border-slate-100 p-4">

                    <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-700">
                      <Package size={23} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-xs font-medium text-slate-500">
                        Tracking ID
                      </p>

                      <h3 className="mt-1 break-all text-base font-bold text-slate-900">
                        {s.trackingId || "-"}
                      </h3>

                      <p className="mt-1 break-words text-sm text-slate-600">
                        {s.customerName || "-"}
                      </p>

                    </div>

                    <div className="shrink-0">
                      <StatusBadge status={s.status} />
                    </div>

                  </div>

                  <div className="space-y-3 p-4">

                    <div className="flex items-center justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Mobile
                      </span>

                      <span className="text-right text-sm font-medium text-slate-800">
                        {s.mobile || "-"}
                      </span>

                    </div>

                    <div className="flex items-center justify-between gap-4">

                      <span className="text-sm text-slate-500">
                        Created At
                      </span>

                      <span className="text-right text-sm font-medium text-slate-800">
                        {s.createdAt
                          ? new Date(s.createdAt).toLocaleDateString()
                          : "-"}
                      </span>

                    </div>

                    <div>

                      <p className="mb-2 text-sm font-medium text-slate-500">
                        Latest Update
                      </p>

                      <p className="text-sm text-slate-800">
                        {s.timeline?.length
                          ? s.timeline[s.timeline.length - 1].location || "-"
                          : "-"}
                      </p>

                    </div>

                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 p-3">
                    <ActionButtons shipment={s} />
                  </div>

                </article>

              ))}

            </div>

            {/* DESKTOP TABLE */}

            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">

              <div className="overflow-x-auto">

                <table className="w-full min-w-[760px] text-left">

                  <thead className="bg-blue-600 text-white">

                    <tr>

                      <th className="px-4 py-4 text-sm font-semibold">
                        Tracking ID
                      </th>

                      <th className="px-4 py-4 text-sm font-semibold">
                        Customer
                      </th>

                      <th className="px-4 py-4 text-sm font-semibold">
                        Mobile
                      </th>

                      <th className="px-4 py-4 text-sm font-semibold">
                        Status
                      </th>

                      <th className="px-4 py-4 text-sm font-semibold">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {shipments.map((s) => (

                      <tr
                        key={s._id}
                        className="border-t border-slate-100 transition hover:bg-slate-50"
                      >

                        <td className="px-4 py-4 text-sm font-semibold text-slate-800">
                          <span className="break-all">
                            {s.trackingId || "-"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-700">
                          {s.customerName || "-"}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-700">
                          {s.mobile || "-"}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={s.status} />
                        </td>

                        <td className="px-4 py-4">
                          <ActionButtons shipment={s} />
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          </>

        )}

      </div>

    </div>
  );
}