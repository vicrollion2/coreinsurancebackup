import React, { useState, useEffect } from 'react';
import DashboardLayout from '@components/layoutunderwriter';
import ProductNavigation from '@components/settings/productnavigation';
import { API_BASE_URL } from '@utils/api';
import axios from 'axios';

const FlexibleEndowment = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    } else {
      setError('No authentication token found. Please log in.');
    }
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }
    if (!token) {
      setError('Authentication token missing. Please log in.');
      return;
    }

    // Validate filename for Flexible Endowment
    const filename = file.name.toLowerCase();
    if (!filename.includes('flexible') && !filename.includes('endowment')) {
      setError('Please upload a Flexible Endowment Excel file. The filename should contain "Flexible" or "Endowment".');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('excel_file', file);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload-flexible-endowment`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      setMessage(`Flexible Endowment rates uploaded successfully! Product: ${response.data.product_name}, Variants: ${response.data.variants_processed.join(', ')}, Records: ${response.data.records_created}`);
      setFile(null);
      
      // Clear file input
      document.getElementById('excelFile').value = '';
      
    } catch (err) {
      setError('Error uploading rates: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <div className="row gx-6">
          <ProductNavigation />
          <div className="col-12 col-lg-8 pt-6 pt-lg-0">
            <div className="card mb-6">
              <div className="card-body">
                <div className="d-flex justify-content-between mb-4">
                  <h5 className="card-title">Flexible Endowment Rate Table Management</h5>
                </div>
                <p className="mb-4">
                  Upload an Excel file to populate or update the rate table for Flexible Endowment.
                  <strong> File naming: </strong> The system will automatically detect Flexible Endowment from your filename.
                  <br />
                  <strong>Note: </strong> Uploading will overwrite any existing rates for this product only.
                  <br />
                  <strong>Variants: </strong> 25_25_50, 25_25_75, 25_25_100
                </p>
                <form onSubmit={handleSubmit}>
                  <div className="row mb-3">
                    <div className="col-md-8">
                      <div className="form-group">
                        <label htmlFor="excelFile">Select Flexible Endowment Excel File (.xlsx or .xls)</label>
                        <input
                          type="file"
                          className="form-control"
                          id="excelFile"
                          accept=".xlsx,.xls"
                          onChange={handleFileChange}
                          required
                        />
                        <div className="form-text">
                          Expected filename format: "Fortis Global Flexible Endowment.xlsx" or any file containing "Flexible" or "Endowment"
                        </div>
                      </div>
                    </div>
                  </div>
                  {error && <div className="alert alert-danger">{error}</div>}
                  {message && <div className="alert alert-success">{message}</div>}
                  <div className="row">
                    <div className="col-md-12 text-end">
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={isUploading || !token}
                        style={{ opacity: (isUploading || !token) ? 0.6 : 1 }}
                      >
                        {isUploading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Uploading...
                          </>
                        ) : (
                          'Upload and Update Rates'
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FlexibleEndowment;