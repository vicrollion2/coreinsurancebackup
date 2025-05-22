import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { RiUserLine, RiPagesLine, RiWalletLine, RiMoneyDollarCircleLine, RiAddLine } from "react-icons/ri";
import DashboardLayout from '@components/layout'; 
import { fetchData } from "@utils/api";
import Link from "next/link";

const InvoiceList = () => {
  const [policies, setPolicies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  useEffect(() => {
    const loadPolicies = async () => {
      try {
        const response = await fetchData("underwriting-policies");
        if (response?.data && Array.isArray(response.data)) {
          // Only include policies that have at least one invoice
          const policiesWithInvoices = response.data.filter(
            (policy) => Array.isArray(policy.invoices) && policy.invoices.length > 0
          );
          setPolicies(policiesWithInvoices);
        } else {
          setPolicies([]);
        }
      } catch (error) {
        console.error("Error fetching policies:", error);
        setPolicies([]);
      }
    };
    loadPolicies();
  }, []);

  const filteredPolicies = policies.filter((policy) =>
    policy.policy_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.user?.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.user?.lastname?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        {/* Invoice Summary */}
        <div className="card mb-6">
          <div className="card-body">
            <div className="row gy-4">
              <div className="col-sm-6 col-lg-3">
                <div className="d-flex justify-content-between align-items-start border-end pb-4">
                  <div>
                    <h4 className="mb-0">{policies.length}</h4>
                    <p className="mb-0">Clients</p>
                  </div>
                  <div className="avatar">
                    <span className="avatar-initial rounded-3">
                      <RiUserLine className="text-heading ri-26px" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-sm-6 col-lg-3">
                <div className="d-flex justify-content-between align-items-start border-end pb-4">
                  <div>
                    <h4 className="mb-0">{policies.length}</h4>
                    <p className="mb-0">Invoices</p>
                  </div>
                  <div className="avatar">
                    <span className="avatar-initial rounded-3">
                      <RiPagesLine className="text-heading ri-26px" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-sm-6 col-lg-3">
                <div className="d-flex justify-content-between align-items-start border-end pb-4">
                  <div>
                    <h4 className="mb-0">0</h4>
                    <p className="mb-0">Paid</p>
                  </div>
                  <div className="avatar">
                    <span className="avatar-initial rounded-3">
                      <RiWalletLine className="text-heading ri-26px" />
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-sm-6 col-lg-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h4 className="mb-0">0</h4>
                    <p className="mb-0">Unpaid</p>
                  </div>
                  <div className="avatar">
                    <span className="avatar-initial rounded-3">
                      <RiMoneyDollarCircleLine className="text-heading ri-26px" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>



    

        {/* Search and Create Policy Button */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <input
            type="text"
            className="form-control w-50"
            placeholder="Search by client or policy number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => router.push("invoices/add")}>
            <RiAddLine className="me-1" /> Create Policy
          </button>
        </div>

        {/* Policy Table */}
        <div className="card">
          <div className="card-datatable table-responsive">
            {filteredPolicies.length > 0 ? (
              <table className="invoice-list-table table">
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Policy No</th>
                    <th>Client</th>
                    <th>Suggested Rate</th>
                    <th>Rate Set</th>
                    <th>Remarks</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPolicies.map((policy) =>
                    policy.invoices.map((invoice, index) => (
                      <tr key={`${policy.policy_no}-${invoice.id}-${index}`}>
                        <td>00{invoice.id}</td>
                        <td>{policy.policy_no}</td>
                        <td>{`${policy.user?.firstname || ""} ${policy.user?.lastname || ""}`}</td>
                        <td>{invoice.suggested_price_rate}</td>
                        <td>{invoice.new_price_rate}</td>
                        <td>{invoice.remarks}</td>
                        <td>{policy.status}</td>
                        <td>
                        <Link href={`invoices/${policy.id}`} className="btn btn-primary btn-sm">
  View
</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <div className="text-center p-4">No policies with invoices found</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InvoiceList;
