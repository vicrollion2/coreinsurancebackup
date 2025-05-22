import React from 'react';
import DashboardLayout from '@components/layout';
import { useState, useReducer } from "react";

const initialState = [
  { id: 1, item: "", description: "", cost: "", qty: "1", discount: "0", tax1: "0%", tax2: "0%" }
];

function reducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM":
      return [...state, { id: Date.now(), item: "", description: "", cost: "", qty: "1", discount: "0", tax1: "0%", tax2: "0%" }];
    case "REMOVE_ITEM":
      return state.filter((item) => item.id !== action.id);
    case "UPDATE_ITEM":
      return state.map((item) => (item.id === action.id ? { ...item, [action.field]: action.value } : item));
    default:
      return state;
  }
}

const InvoicePage = () => {
    const [items, dispatch] = useReducer(reducer, initialState);
  return (
    <DashboardLayout>
    <div className="content-wrapper">
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row invoice-add">
          <div className="col-lg-9 col-12 mb-lg-0 mb-6">
            <div className="card invoice-preview-card p-sm-12 p-6">
              <div className="card-body invoice-preview-header rounded-4 text-heading p-6 px-3">
                <div className="row mx-0 px-3 row-gap-6">
                  <div className="col-md-8 ps-0">
                    <div className="d-flex svg-illustration align-items-center gap-2 mb-6">
                      <span className="app-brand-logo demo">
                        <span style={{ color: 'var(--bs-primary)' }}></span>
                      </span>
                      <span className="mb-0 app-brand-text demo fw-semibold">Standard Insurance Alliance</span>
                    </div>
                    <p className="mb-1">Office 149, 450 South Brand Brooklyn</p>
                    <p className="mb-1">San Diego County, CA 91905, USA</p>
                    <p className="mb-0">+1 (123) 456 7891, +44 (876) 543 2198</p>
                  </div>
                  <div className="col-md-4 col-8 pe-0 ps-0 ps-md-2">
                    <dl className="row mb-0 gx-4">
                      <dt className="col-sm-5 mb-2 d-md-flex align-items-center justify-content-start">
                        <span className="h5 text-capitalize mb-0 text-nowrap">Invoice</span>
                      </dt>
                      <dd className="col-sm-7">
                        <div className="input-group input-group-merge input-group-sm">
                          <span className="input-group-text">#</span>
                          <input type="text" className="form-control" placeholder="45678" id="invoiceId" />
                        </div>
                      </dd>
                      <dt className="col-sm-5 mb-2 d-md-flex align-items-center justify-content-start">
                        <span className="fw-normal">Date Issued:</span>
                      </dt>
                      <dd className="col-sm-7">
                        <input type="text" className="form-control form-control-sm invoice-date" placeholder="12/13/2013" />
                      </dd>
                      <dt className="col-sm-5 d-md-flex align-items-center justify-content-start">
                        <span className="fw-normal text-nowrap">Due Date:</span>
                      </dt>
                      <dd className="col-sm-7 mb-0">
                        <input type="text" className="form-control form-control-sm due-date" placeholder="4/23/2023" />
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="card-body py-6 px-0">
                <div className="row">
                  <div className="col-md-6 col-sm-5 col-12 mb-sm-0 mb-6">
                    <h6>Invoice To:</h6>
                    <select className="form-select mb-4 w-50">
                      <option value="Thomas shelby">Thomas Shelby</option>
                      <option value="Wesley Burland">Wesley Burland</option>
                      <option value="Vladamir Koschek">Vladamir Koschek</option>
                      <option value="Tyne Widmore">Tyne Widmore</option>
                    </select>
                    <p className="mb-1">Shelby Company Limited</p>
                    <p className="mb-1">Small Heath, B10 0HF, UK</p>
                    <p className="mb-1">718-986-6062</p>
                    <p className="mb-0">peakyFBlinders@gmail.com</p>
                  </div>
                  <div className="col-md-6 col-sm-7">
                    <h6>Bill To:</h6>
                    <table>
                      <tbody>
                        <tr>
                          <td className="pe-4">Total Due:</td>
                          <td>$12,110.55</td>
                        </tr>
                        <tr>
                          <td className="pe-4">Bank name:</td>
                          <td>American Bank</td>
                        </tr>
                        <tr>
                          <td className="pe-4">Country:</td>
                          <td>United States</td>
                        </tr>
                        <tr>
                          <td className="pe-4">IBAN:</td>
                          <td>ETD95476213874685</td>
                        </tr>
                        <tr>
                          <td className="pe-4">SWIFT code:</td>
                          <td>BR91905</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <hr className="mt-0 mb-6" />
              <hr class="mt-0 mb-6" />
                    <div className="card-body p-0 pb-6">
                      <form className="source-item">
                        <div className="mb-4" data-repeater-list="group-a">
                          <div className="repeater-wrapper pt-0 pt-md-9" data-repeater-item>
                            <div className="d-flex border rounded position-relative pe-0">
                              <div className="row w-100 p-5 gx-5">
                                <div className="col-md-6 col-12 mb-md-0 mb-4">
                                  <p className="h6 repeater-title">Policy</p>
                                  <select className="form-select item-details mb-5">
                                    <option selected disabled>Select Policy</option>
                                    <option value="App Design">Comprehensive Motor</option>
                                    <option value="App Customization">Buglary</option>
                                    <option value="ABC Template">Fire</option>
                                    <option value="App Development">Life Insurance</option>
                                  </select>
                                  <textarea class="form-control" rows="2" placeholder="Item Information"></textarea>
                                </div>
                                <div class="col-md-3 col-12 mb-md-0 mb-4">
                                  <p class="h6 repeater-title">Cost</p>
                                  <input
                                    type="text"
                                    class="form-control invoice-item-price mb-5"
                                    placeholder="00"
                                    min="12" />
                                  <div>
                                    <div class="mb-1">Discount:</div>
                                    <span class="discount me-2">0%</span>
                                    <span
                                      class="tax-1 me-2"
                                      data-bs-toggle="tooltip"
                                      data-bs-placement="top"
                                      title="Tax 1"
                                      >0%</span>
                                    <span class="tax-2" data-bs-toggle="tooltip" data-bs-placement="top" title="Tax 2"
                                      >0%</span>
                                  </div>
                                </div>
                                <div class="col-md-2 col-12 mb-md-0 mb-4">
                                  <p class="h6 repeater-title">Qty</p>
                                  <input
                                    type="text"
                                    class="form-control invoice-item-qty"
                                    placeholder="1"
                                    min="1"
                                    max="50" />
                                </div>
                                <div className="col-md-1 col-12 pe-0">
                                  <p className="h6 repeater-title">Price</p>
                                  <p className="mb-0 mt-2 text-heading">NGN5000.00</p>
                                </div>
                              </div>
                              <div
                                className="d-flex flex-column align-items-center justify-content-between border-start p-2">
                                <i className="ri-close-line cursor-pointer" data-repeater-delete></i>
                                <div className="dropdown">
                                  <i
                                    className="ri-settings-3-line cursor-pointer more-options-dropdown"
                                    role="button"
                                    id="dropdownMenuButton"
                                    data-bs-toggle="dropdown"
                                    data-bs-auto-close="outside"
                                    aria-expanded="false">
                                  </i>
                                  <div
                                    className="dropdown-menu dropdown-menu-end w-px-300 p-4"
                                    aria-labelledby="dropdownMenuButton">
                                    <div class="row g-3">
                                      <div class="col-12">
                                        <label for="discountInput" className="form-label">Discount(%)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          id="discountInput"
                                          min="0"
                                          max="100" />
                                      </div>
                                      <div class="col-md-6">
                                        <label for="taxInput1" className="form-label">Tax 1</label>
                                        <select name="tax-1-input" id="taxInput1" className="form-select tax-select">
                                          <option value="0%" selected>0%</option>
                                          <option value="1%">1%</option>
                                          <option value="10%">10%</option>
                                          <option value="18%">18%</option>
                                          <option value="40%">40%</option>
                                        </select>
                                      </div>
                                      <div class="col-md-6">
                                        <label for="taxInput2" className="form-label">Tax 2</label>
                                        <select name="tax-2-input" id="taxInput2" class="form-select tax-select">
                                          <option value="0%" selected>0%</option>
                                          <option value="1%">1%</option>
                                          <option value="10%">10%</option>
                                          <option value="18%">18%</option>
                                          <option value="40%">40%</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div class="dropdown-divider my-4"></div>
                                    <button type="button" className="btn btn-outline-primary btn-apply-changes">
                                      Apply
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div class="row">
                          <div class="col-12">
                            <button type="button" className="btn btn-sm btn-primary" data-repeater-create>
                              <i class="ri-add-line ri-14px me-1_5"></i> Add Item
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                    </div>
                    </div>

                    
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default InvoicePage;