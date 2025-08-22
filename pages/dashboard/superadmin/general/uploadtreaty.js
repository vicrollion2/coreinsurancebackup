import React, { useEffect, useState, useCallback, useRef } from 'react';
import DashboardLayout from '@components/layout';
import { fetchData, API_BASE_URL } from '@utils/api';
import axios from 'axios';
import * as XLSX from 'xlsx'; // Import the xlsx library

// Helper for unique IDs (for dynamic forms)
let sectionIdCounter = 0;
let layerIdCounter = 0;
let lineIdCounter = 0;
let limitIdCounter = 0;

const TreatyManager = () => {
    const [treaties, setTreaties] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const [editingTreatyId, setEditingTreatyId] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);
    const [isLoadingTreaties, setIsLoadingTreaties] = useState(false);
    const [error, setError] = useState(null);
    const [uploadingExcel, setUploadingExcel] = useState(false); // New state for Excel upload loading
    const [uploadMessage, setUploadMessage] = useState(null); // New state for Excel upload messages

    const fileInputRef = useRef(null); // Ref for the hidden file input

    const [topLevelProducts, setTopLevelProducts] = useState([]);

    const [newTreaty, setNewTreaty] = useState({
        name: '',
        type: 'XOL',
        status: 'draft',
        effective_date: '',
        expiration_date: '',
        sections: [],
    });

    const fetchTreaties = useCallback(async () => {
        setIsLoadingTreaties(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found. Please log in.');
            }
            const response = await axios.get(`${API_BASE_URL}/treaties`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setTreaties(response.data);
        } catch (error) {
            console.error('Error fetching treaties:', error.response ? error.response.data : error.message);
            setError(`Failed to fetch treaties: ${error.response?.data?.message || error.message}`);
        } finally {
            setIsLoadingTreaties(false);
        }
    }, []);

    const fetchProducts = useCallback(async () => {
        setIsLoadingProducts(true);
        try {
            const res = await fetchData('products');
            setTopLevelProducts(res);
        } catch (err) {
            console.error('Error fetching products:', err);
        } finally {
            setIsLoadingProducts(false);
        }
    }, []);

    useEffect(() => {
        fetchTreaties();
        fetchProducts();
    }, [fetchTreaties, fetchProducts]);

    const handleTreatyChange = (e) => {
        const { name, value } = e.target;
        setNewTreaty(prev => ({ ...prev, [name]: value }));
    };

    const addSection = () => {
        setNewTreaty(prev => ({
            ...prev,
            sections: [
                ...prev.sections,
                {
                    _id: sectionIdCounter++,
                    id: null,
                    selectedProductId: '',
                    selectedCategoryId: '',
                    currentCategories: [],
                    treaty_type_specific: 'XOL Cover',
                    layers: [{ _id: layerIdCounter++, layer_number: 1, deductible: '', xs: '', layer_cover: '' }],
                    lines: [],
                    limits: [{ _id: limitIdCounter++, limit_type: 'Free Cover Limit', sub_type: '', amount: '' }],
                }
            ]
        }));
    };

    const removeSection = (sectionUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.filter(sec => sec._id !== sectionUniqueId)
        }));
    };

    const handleSectionChange = (sectionUniqueId, field, value) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    if (field === 'selectedProductId') {
                        const selectedProduct = topLevelProducts.find(p => p.id === parseInt(value));
                        return {
                            ...sec,
                            selectedProductId: value,
                            selectedCategoryId: '',
                            currentCategories: selectedProduct ? selectedProduct.children : [],
                        };
                    } else if (field === 'selectedCategoryId') {
                        return {
                            ...sec,
                            selectedCategoryId: value,
                        };
                    } else if (field === 'treaty_type_specific') {
                        return {
                            ...sec,
                            [field]: value,
                            layers: value === 'XOL Cover' ? [{ _id: layerIdCounter++, layer_number: 1, deductible: '', xs: '', layer_cover: '' }] : [],
                            lines: value === 'Surplus' ? [{ _id: lineIdCounter++, line_type: 'Individual', deductible: '', multiplier: '', layer_cover: '' }] : [],
                        };
                    }
                    return { ...sec, [field]: value };
                }
                return sec;
            })
        }));
    };

    const addLayer = (sectionUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    const nextLayerNum = sec.layers.length > 0 ? Math.max(...sec.layers.map(l => l.layer_number)) + 1 : 1;
                    return {
                        ...sec,
                        layers: [
                            ...sec.layers,
                            { _id: layerIdCounter++, layer_number: nextLayerNum, deductible: '', xs: '', layer_cover: '' }
                        ]
                    };
                }
                return sec;
            })
        }));
    };

    const removeLayer = (sectionUniqueId, layerUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        layers: sec.layers.filter(layer => layer._id !== layerUniqueId)
                    };
                }
                return sec;
            })
        }));
    };

    const handleLayerChange = (sectionUniqueId, layerUniqueId, field, value) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        layers: sec.layers.map(layer => {
                            if (layer._id === layerUniqueId) {
                                return { ...layer, [field]: value };
                            }
                            return layer;
                        })
                    };
                }
                return sec;
            })
        }));
    };

    const addLine = (sectionUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        lines: [
                            ...sec.lines,
                            { _id: lineIdCounter++, line_type: 'Individual', deductible: '', multiplier: '', layer_cover: '' }
                        ]
                    };
                }
                return sec;
            })
        }));
    };

    const removeLine = (sectionUniqueId, lineUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        lines: sec.lines.filter(line => line._id !== lineUniqueId)
                    };
                }
                return sec;
            })
        }));
    };

    const handleLineChange = (sectionUniqueId, lineUniqueId, field, value) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        lines: sec.lines.map(line => {
                            if (line._id === lineUniqueId) {
                                return { ...line, [field]: value };
                            }
                            return line;
                        })
                    };
                }
                return sec;
            })
        }));
    };

    const addLimit = (sectionUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        limits: [
                            ...sec.limits,
                            { _id: limitIdCounter++, limit_type: 'Free Cover Limit', sub_type: '', amount: '' }
                        ]
                    };
                }
                return sec;
            })
        }));
    };

    const removeLimit = (sectionUniqueId, limitUniqueId) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        limits: sec.limits.filter(limit => limit._id !== limitUniqueId)
                    };
                }
                return sec;
            })
        }));
    };

    const handleLimitChange = (sectionUniqueId, limitUniqueId, field, value) => {
        setNewTreaty(prev => ({
            ...prev,
            sections: prev.sections.map(sec => {
                if (sec._id === sectionUniqueId) {
                    return {
                        ...sec,
                        limits: sec.limits.map(limit => {
                            if (limit._id === limitUniqueId) {
                                return { ...limit, [field]: value };
                            }
                            return limit;
                        })
                    };
                }
                return sec;
            })
        }));
    };

    const handleToggleCreate = () => {
        setIsCreating(prev => !prev);
        setEditingTreatyId(null);
        setError(null);
        setUploadMessage(null); // Clear upload messages on toggle

        setNewTreaty({
            name: '',
            type: 'XOL',
            status: 'draft',
            effective_date: '',
            expiration_date: '',
            sections: [
                {
                    _id: sectionIdCounter++,
                    id: null,
                    selectedProductId: '',
                    selectedCategoryId: '',
                    currentCategories: [],
                    treaty_type_specific: 'XOL Cover',
                    layers: [{ _id: layerIdCounter++, layer_number: 1, deductible: '', xs: '', layer_cover: '' }],
                    lines: [],
                    limits: [{ _id: limitIdCounter++, limit_type: 'Free Cover Limit', sub_type: '', amount: '' }],
                }
            ],
        });
    };

    const handleEditTreaty = useCallback(async (treatyId) => {
        try {
            setIsLoadingTreaties(true);
            setError(null);
            setUploadMessage(null);

            if (topLevelProducts.length === 0) {
                await fetchProducts();
            }

            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found. Please log in.');
            }

            const res = await axios.get(`${API_BASE_URL}/treaties/${treatyId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const treatyToEdit = res.data;

            const mappedSections = treatyToEdit.sections.map(sec => {
                let initialSelectedProductId = '';
                let initialSelectedCategoryId = '';
                let initialCurrentCategories = [];

                const backendProductId = parseInt(sec.product_id);

                const allProductsFlat = topLevelProducts.flatMap(p => [
                    { ...p, isParent: true },
                    ...(p.children || []).map(child => ({ ...child, parent_id: p.id }))
                ]);

                const foundProduct = allProductsFlat.find(p => p.id === backendProductId);

                if (foundProduct) {
                    if (foundProduct.isParent) {
                        initialSelectedProductId = foundProduct.id.toString();
                        initialSelectedCategoryId = '';
                        initialCurrentCategories = foundProduct.children || [];
                    } else {
                        initialSelectedCategoryId = foundProduct.id.toString();
                        initialSelectedProductId = foundProduct.parent_id.toString();
                        const parentProduct = topLevelProducts.find(p => p.id === foundProduct.parent_id);
                        initialCurrentCategories = parentProduct ? parentProduct.children : [];
                    }
                }

                return {
                    _id: sectionIdCounter++,
                    id: sec.id,
                    selectedProductId: initialSelectedProductId,
                    selectedCategoryId: initialSelectedCategoryId,
                    currentCategories: initialCurrentCategories,
                    treaty_type_specific: sec.treaty_type_specific || '',
                    layers: sec.layers.map(layer => ({
                        _id: layerIdCounter++,
                        id: layer.id,
                        layer_number: layer.layer_number,
                        deductible: layer.deductible,
                        xs: layer.xs || '',
                        layer_cover: layer.layer_cover,
                    })),
                    lines: sec.lines.map(line => ({
                        _id: lineIdCounter++,
                        id: line.id,
                        line_type: line.line_type,
                        deductible: line.deductible,
                        multiplier: line.multiplier || '',
                        layer_cover: line.layer_cover,
                    })),
                    limits: sec.limits.map(limit => ({
                        _id: limitIdCounter++,
                        id: limit.id,
                        limit_type: limit.limit_type,
                        sub_type: limit.sub_type || '',
                        amount: limit.amount,
                    })),
                };
            });

            setNewTreaty({
                id: treatyToEdit.id,
                name: treatyToEdit.name,
                type: treatyToEdit.type,
                status: treatyToEdit.status,
                effective_date: treatyToEdit.effective_date ? treatyToEdit.effective_date.split('T')[0] : '',
                expiration_date: treatyToEdit.expiration_date ? treatyToEdit.expiration_date.split('T')[0] : '',
                sections: mappedSections,
            });
            setEditingTreatyId(treatyId);
            setIsCreating(true);
            setError(null);
        } catch (err) {
            console.error('Error fetching treaty for edit:', err.response ? err.response.data : err.message);
            alert(`Failed to load treaty for editing: ${err.response?.data?.message || err.message}`);
            setError(`Failed to load treaty for editing: ${err.response?.data?.message || err.message}`);
        } finally {
            setIsLoadingTreaties(false);
        }
    }, [topLevelProducts, fetchProducts]);

    const handleSaveTreaty = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setError(null);
        setUploadMessage(null);

        try {
            if (!newTreaty.name || !newTreaty.type || newTreaty.sections.length === 0) {
                throw new Error("Treaty name, type, and at least one section are required.");
            }
            newTreaty.sections.forEach(sec => {
                const finalProductId = sec.selectedCategoryId || sec.selectedProductId;
                if (!finalProductId) {
                    throw new Error("Each treaty section must have a Business Class or Category selected.");
                }
            });

            const treatyData = {
                name: newTreaty.name,
                type: newTreaty.type,
                status: newTreaty.status,
                effective_date: newTreaty.effective_date || null,
                expiration_date: newTreaty.expiration_date || null,
                sections: newTreaty.sections.map(sec => {
                    const productIdToSend = sec.selectedCategoryId || sec.selectedProductId;

                    const sectionPayload = {
                        product_id: parseInt(productIdToSend),
                        treaty_type_specific: sec.treaty_type_specific,
                        layers: sec.layers.map(layer => {
                            const layerPayload = {
                                layer_number: parseInt(layer.layer_number),
                                deductible: parseFloat(layer.deductible),
                                xs: layer.xs,
                                layer_cover: parseFloat(layer.layer_cover),
                            };
                            if (layer.id !== null) {
                                layerPayload.id = layer.id;
                            }
                            return layerPayload;
                        }),
                        lines: sec.lines.map(line => {
                            const linePayload = {
                                line_type: line.line_type,
                                deductible: parseFloat(line.deductible),
                                multiplier: line.multiplier ? parseInt(line.multiplier) : null,
                                layer_cover: parseFloat(line.layer_cover),
                            };
                            if (line.id !== null) {
                                linePayload.id = line.id;
                            }
                            return linePayload;
                        }),
                        limits: sec.limits.map(limit => {
                            const limitPayload = {
                                limit_type: limit.limit_type,
                                sub_type: limit.sub_type,
                                amount: parseFloat(limit.amount),
                            };
                            if (limit.id !== null) {
                                limitPayload.id = limit.id;
                            }
                            return limitPayload;
                        }),
                    };

                    if (sec.id !== null) {
                        sectionPayload.id = sec.id;
                    }
                    return sectionPayload;
                })
            };

            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found. Please log in.');
            }

            const config = {
                headers: { 'Authorization': `Bearer ${token}` }
            };

            let res;
            if (editingTreatyId) {
                res = await axios.put(`${API_BASE_URL}/treaties/${editingTreatyId}`, treatyData, config);
                setTreaties(treaties.map(t => (t.id === editingTreatyId ? res.data : t)));
                alert('Treaty updated successfully!');
            } else {
                res = await axios.post(`${API_BASE_URL}/treaties`, treatyData, config);
                setTreaties([...treaties, res.data]);
                alert('Treaty saved successfully!');
            }

            handleToggleCreate();
        } catch (err) {
            console.error('Error saving treaty:', err.response ? err.response.data : err.message);
            const errorMessage = err.response?.data?.message || err.message;
            const validationErrors = err.response?.data?.errors;

            let fullErrorMessage = `Error saving treaty: ${errorMessage}`;
            if (validationErrors) {
                fullErrorMessage += "\n\nValidation Errors:\n" +
                    Object.entries(validationErrors)
                        .map(([field, messages]) => `- ${field}: ${messages.join(', ')}`)
                        .join('\n');
            }
            alert(fullErrorMessage);
            setError(fullErrorMessage);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteTreaty = async (id) => {
        if (!window.confirm('Are you sure you want to delete this treaty? This will delete all associated sections, layers, lines, and limits.')) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found. Please log in.');
            }
            await axios.delete(`${API_BASE_URL}/treaties/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setTreaties(treaties.filter(t => t.id !== id));
            alert('Treaty deleted successfully!');
            setError(null);
        } catch (err) {
            console.error('Error deleting treaty:', err.response ? err.response.data : err.message);
            alert(`Error deleting treaty: ${err.response?.data?.message || err.message}`);
            setError(`Failed to delete treaty: ${err.response?.data?.message || err.message}`);
        }
    };

    // --- NEW: Excel Upload Handlers ---

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            parseExcelFile(file);
        }
    };

    const parseExcelFile = (file) => {
        setUploadingExcel(true);
        setUploadMessage(null);
        setError(null); // Clear general errors too

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });

                const sheetName = workbook.SheetNames[0]; // Get the first sheet
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // Get data as array of arrays

                console.log("Parsed Excel JSON:", json);

                // Assuming the first row is headers, and data starts from the second row
                // This parsing logic is a simplified example based on the image provided.
                // It assumes a consistent structure.
                const newSections = [];
                let currentSection = null;

                // Function to clean and parse numeric values
                const parseNumeric = (value) => {
                    if (typeof value === 'string') {
                        // Remove currency symbols, commas, and then parse
                        return parseFloat(value.replace(/[^0-9.-]+/g, "")) || 0;
                    }
                    return parseFloat(value) || 0;
                };

                for (let i = 0; i < json.length; i++) {
                    const row = json[i];
                    const firstCell = row[0] ? String(row[0]).trim() : '';

                    // Detect new section (Business Class)
                    if (firstCell && !firstCell.startsWith('1st Layer') && !firstCell.startsWith('2nd Layer') &&
                        !firstCell.startsWith('3rd Layer') && !firstCell.startsWith('Individual') &&
                        !firstCell.startsWith('Group') && !firstCell.startsWith('Free Cover Limit') &&
                        !firstCell.startsWith('Auomatic Acceptance Limit') &&
                        firstCell !== 'XOL Cover' && firstCell !== 'Surplus' &&
                        firstCell !== 'Deductible' && firstCell !== 'Layer Cover' && firstCell !== 'Xs' &&
                        firstCell !== 'Multiplier' && firstCell !== 'Sub Type' && firstCell !== 'Amount' &&
                        firstCell !== 'GENERAL BUSINESS NON-PROPORTIONAL TREATY' && firstCell !== 'Life Assurance') {

                        if (currentSection) {
                            newSections.push(currentSection);
                        }
                        currentSection = {
                            _id: sectionIdCounter++,
                            id: null,
                            selectedProductId: '', // Will need to be mapped to actual product IDs
                            selectedCategoryId: '', // Will need to be mapped to actual category IDs
                            currentCategories: [], // Will be populated dynamically
                            treaty_type_specific: '', // Will be set by parsing next rows
                            layers: [],
                            lines: [],
                            limits: [],
                            // For now, we'll store the raw business class name from Excel
                            excelBusinessClassName: firstCell,
                        };
                        console.log("Detected new section:", firstCell);
                    } else if (currentSection) {
                        // Parse layers (XOL Cover)
                        if (firstCell.includes('Layer') && row[1] && String(row[1]).trim() === 'XOL Cover') {
                            currentSection.treaty_type_specific = 'XOL Cover';
                            currentSection.layers.push({
                                _id: layerIdCounter++,
                                id: null,
                                layer_number: parseInt(firstCell.match(/\d+/)[0]),
                                deductible: parseNumeric(row[2]),
                                xs: row[3] ? String(row[3]).trim() : '',
                                layer_cover: parseNumeric(row[4]),
                            });
                        }
                        // Parse lines (Surplus)
                        else if (firstCell.includes('Individual') && row[1] && String(row[1]).trim() === 'Surplus') {
                            currentSection.treaty_type_specific = 'Surplus';
                            currentSection.lines.push({
                                _id: lineIdCounter++,
                                id: null,
                                line_type: 'Individual', // From firstCell
                                deductible: parseNumeric(row[2]),
                                multiplier: parseNumeric(row[3]),
                                layer_cover: parseNumeric(row[4]),
                            });
                        }
                        else if (firstCell.includes('Group') && row[1] && String(row[1]).trim() === 'Suplus') { // Typo in image: Suplus -> Surplus
                            currentSection.treaty_type_specific = 'Surplus';
                            currentSection.lines.push({
                                _id: lineIdCounter++,
                                id: null,
                                line_type: 'Group', // From firstCell
                                deductible: parseNumeric(row[2]),
                                multiplier: parseNumeric(row[3]),
                                layer_cover: parseNumeric(row[4]),
                            });
                        }
                        // Parse limits
                        else if (firstCell === 'Free Cover Limit' || firstCell === 'Auomatic Acceptance Limit') { // Typo in image: Auomatic -> Automatic
                            const limitType = firstCell === 'Free Cover Limit' ? 'Free Cover Limit' : 'Automatic Acceptance Limit';
                            // Assuming the next row contains 'Individual' or 'Group' and the amount
                            const nextRow = json[i + 1];
                            if (nextRow && nextRow[0]) {
                                const subType = String(nextRow[0]).trim();
                                if (subType === 'Individual' || subType === 'Group') {
                                    currentSection.limits.push({
                                        _id: limitIdCounter++,
                                        id: null,
                                        limit_type: limitType,
                                        sub_type: subType,
                                        amount: parseNumeric(nextRow[1]),
                                    });
                                    i++; // Skip the next row as it's part of this limit
                                }
                            }
                        }
                    }
                }
                if (currentSection) {
                    newSections.push(currentSection);
                }

                // Now, map excelBusinessClassName to actual product IDs
                const mappedSectionsWithProductIds = newSections.map(sec => {
                    let selectedProductId = '';
                    let selectedCategoryId = '';
                    let currentCategories = [];

                    // Try to find a direct match for the excelBusinessClassName
                    const foundTopLevelProduct = topLevelProducts.find(p => p.name === sec.excelBusinessClassName);

                    if (foundTopLevelProduct) {
                        selectedProductId = foundTopLevelProduct.id.toString();
                        currentCategories = foundTopLevelProduct.children || [];
                    } else {
                        // If not a top-level product, check if it's a category
                        for (const topProduct of topLevelProducts) {
                            const foundCategory = (topProduct.children || []).find(c => c.name === sec.excelBusinessClassName);
                            if (foundCategory) {
                                selectedProductId = topProduct.id.toString();
                                selectedCategoryId = foundCategory.id.toString();
                                currentCategories = topProduct.children || [];
                                break;
                            }
                        }
                    }

                    return {
                        ...sec,
                        selectedProductId,
                        selectedCategoryId,
                        currentCategories,
                    };
                });

                setNewTreaty(prev => ({
                    ...prev,
                    sections: mappedSectionsWithProductIds,
                    // You might want to auto-fill name, type, dates if they are in the Excel
                    // For now, assuming they are manually entered or in a very specific cell.
                }));
                setUploadMessage({ type: 'success', message: 'Excel data loaded successfully! Please review and save the treaty.' });
                setIsCreating(true); // Open the form to show populated data

            } catch (error) {
                console.error("Error parsing Excel file:", error);
                setUploadMessage({ type: 'error', message: `Failed to parse Excel file: ${error.message}. Please ensure the format is correct.` });
            } finally {
                setUploadingExcel(false);
                if (fileInputRef.current) {
                    fileInputRef.current.value = ''; // Clear the file input
                }
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const triggerFileInput = () => {
        fileInputRef.current.click();
    };


    if (isLoadingTreaties || isLoadingProducts) {
        return <DashboardLayout><div className="text-center p-4">Loading data...</div></DashboardLayout>;
    }

    return (
        <DashboardLayout>
            <div className="container-xxl flex-grow-1 container-p-y">
                <h4 className="py-3 mb-4">Treaty Management</h4>

                {!isCreating ? (
                    <>
                        <div className="d-flex justify-content-between mb-4">
                            <h5 className="card-title">Treaties</h5>
                            <div>
                                <button className="btn btn-primary me-2" onClick={handleToggleCreate}>
                                    Add New Treaty
                                </button>
                                <button className="btn btn-info" onClick={triggerFileInput} disabled={uploadingExcel}>
                                    {uploadingExcel ? 'Uploading...' : 'Upload Excel Treaty'}
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                    accept=".xlsx, .xls"
                                />
                            </div>
                        </div>

                        {uploadMessage && (
                            <div className={`alert ${uploadMessage.type === 'success' ? 'alert-success' : 'alert-danger'}`} role="alert">
                                {uploadMessage.message}
                            </div>
                        )}
                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}

                        <div className="table-responsive">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Treaty Name</th>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Effective Date</th>
                                        <th>Expiration Date</th>
                                        <th>Sections</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {treaties.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="text-center">No treaties found</td>
                                        </tr>
                                    ) : (
                                        treaties.map(treaty => (
                                            <tr key={treaty.id}>
                                                <td>{treaty.id}</td>
                                                <td>{treaty.name}</td>
                                                <td>{treaty.type}</td>
                                                <td>{treaty.status}</td>
                                                <td>{treaty.effective_date ? new Date(treaty.effective_date).toLocaleDateString() : 'N/A'}</td>
                                                <td>{treaty.expiration_date ? new Date(treaty.expiration_date).toLocaleDateString() : 'N/A'}</td>
                                                <td>
                                                    {treaty.sections && treaty.sections.length > 0 ? (
                                                        <ul className="list-unstyled mb-0">
                                                            {treaty.sections.map((section, secIdx) => (
                                                                <li key={section.id || secIdx} className="mb-2 p-2 border rounded bg-light">
                                                                    <strong>Section {secIdx + 1}:</strong> {' '}
                                                                    {section.product?.parent ? `${section.product.parent.name} > ` : ''}
                                                                    {section.product?.name || 'N/A'} ({section.treaty_type_specific})
                                                                    {section.layers && section.layers.length > 0 && (
                                                                        <p className="mb-0 ms-2 text-muted small">Layers: {section.layers.map(l => `[#${l.layer_number} D:${l.deductible} C:${l.layer_cover}]`).join(', ')}</p>
                                                                    )}
                                                                    {section.lines && section.lines.length > 0 && (
                                                                        <p className="mb-0 ms-2 text-muted small">Lines: {section.lines.map(l => `[T:${l.line_type} D:${l.deductible} M:${l.multiplier}]`).join(', ')}</p>
                                                                    )}
                                                                    {section.limits && section.limits.length > 0 && (
                                                                        <p className="mb-0 ms-2 text-muted small">Limits: {section.limits.map(l => `[T:${l.limit_type} Amt:${l.amount}]`).join(', ')}</p>
                                                                    )}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        'No Sections'
                                                    )}
                                                </td>
                                                <td>
                                                    <button className="btn btn-info btn-sm me-2" onClick={() => handleEditTreaty(treaty.id)}>
                                                        Edit
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTreaty(treaty.id)}>
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleSaveTreaty} className="card p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="mb-0">{editingTreatyId ? 'Edit Treaty' : 'Create New Treaty'}</h5>
                            <button type="button" className="btn btn-outline-secondary" onClick={handleToggleCreate}>
                                Cancel
                            </button>
                        </div>

                        {uploadMessage && (
                            <div className={`alert ${uploadMessage.type === 'success' ? 'alert-success' : 'alert-danger'}`} role="alert">
                                {uploadMessage.message}
                            </div>
                        )}
                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}

                        <div className="row mb-3">
                            <div className="col-md-4">
                                <label className="form-label">Treaty Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="name"
                                    value={newTreaty.name}
                                    onChange={handleTreatyChange}
                                    required
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Treaty Type (Overall)</label>
                                <select
                                    className="form-select"
                                    name="type"
                                    value={newTreaty.type}
                                    onChange={handleTreatyChange}
                                    required
                                >
                                    <option value="">Select Type</option>
                                    <option value="XOL">XOL</option>
                                    <option value="Surplus">Surplus</option>
                                    <option value="Proportional">Proportional</option>
                                    <option value="Facultative">Facultative</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="form-label">Status</label>
                                <select
                                    className="form-select"
                                    name="status"
                                    value={newTreaty.status}
                                    onChange={handleTreatyChange}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="row mb-4">
                            <div className="col-md-6">
                                <label className="form-label">Effective Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    name="effective_date"
                                    value={newTreaty.effective_date}
                                    onChange={handleTreatyChange}
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Expiration Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    name="expiration_date"
                                    value={newTreaty.expiration_date}
                                    onChange={handleTreatyChange}
                                />
                            </div>
                        </div>

                        <hr className="my-4" />
                        <h5 className="d-flex justify-content-between align-items-center">
                            Treaty Sections
                            <button type="button" className="btn btn-sm btn-success" onClick={addSection}>
                                Add Section
                            </button>
                        </h5>

                        {newTreaty.sections.length === 0 && <p className="text-center text-muted">Add at least one section to define treaty coverage.</p>}

                        {newTreaty.sections.map((section, sectionIndex) => (
                            <div key={section._id} className="card mb-4 p-3 border">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="mb-0">Section {sectionIndex + 1}</h6>
                                    {newTreaty.sections.length > 1 && (
                                        <button type="button" className="btn btn-sm btn-danger" onClick={() => removeSection(section._id)}>
                                            Remove Section
                                        </button>
                                    )}
                                </div>

                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <label className="form-label">Business Class:</label>
                                        <select
                                            className="form-select"
                                            name="selectedProductId"
                                            value={section.selectedProductId}
                                            onChange={e => handleSectionChange(section._id, 'selectedProductId', e.target.value)}
                                            required
                                            disabled={isLoadingProducts}
                                        >
                                            <option value="">Select Business Class</option>
                                            {topLevelProducts.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Category (Optional):</label>
                                        <select
                                            className="form-select"
                                            name="selectedCategoryId"
                                            value={section.selectedCategoryId || ''}
                                            onChange={e => handleSectionChange(section._id, 'selectedCategoryId', e.target.value)}
                                            disabled={!section.selectedProductId || section.currentCategories.length === 0}
                                        >
                                            <option value="">None</option>
                                            {section.currentCategories.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Section Type</label>
                                    <select
                                        className="form-select"
                                        name="treaty_type_specific"
                                        value={section.treaty_type_specific}
                                        onChange={e => handleSectionChange(section._id, 'treaty_type_specific', e.target.value)}
                                        required
                                    >
                                        <option value="">Select Specific Type</option>
                                        <option value="XOL Cover">XOL Cover</option>
                                        <option value="Surplus">Surplus</option>
                                    </select>
                                </div>

                                {section.treaty_type_specific === 'XOL Cover' && (
                                    <div className="mb-3 border-top pt-3">
                                        <h6 className="d-flex justify-content-between align-items-center">
                                            Layers
                                            <button type="button" className="btn btn-sm btn-info" onClick={() => addLayer(section._id)}>
                                                Add Layer
                                            </button>
                                        </h6>
                                        {section.layers.length === 0 && <p className="text-muted small">No layers defined for this XOL section.</p>}
                                        {section.layers.map((layer) => (
                                            <div key={layer._id} className="row g-2 mb-2 bg-light p-2 rounded align-items-end">
                                                <div className="col-md-2">
                                                    <label className="form-label small">Layer #</label>
                                                    <input type="number" className="form-control form-control-sm"
                                                        name="layer_number"
                                                        value={layer.layer_number}
                                                        onChange={e => handleLayerChange(section._id, layer._id, 'layer_number', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="form-label small">Deductible</label>
                                                    <input type="number" step="0.01" className="form-control form-control-sm"
                                                        name="deductible"
                                                        value={layer.deductible}
                                                        onChange={e => handleLayerChange(section._id, layer._id, 'deductible', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="form-label small">XS Label</label>
                                                    <input type="text" className="form-control form-control-sm"
                                                        name="xs"
                                                        value={layer.xs}
                                                        onChange={e => handleLayerChange(section._id, layer._id, 'xs', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="form-label small">Layer Cover</label>
                                                    <input type="number" step="0.01" className="form-control form-control-sm"
                                                        name="layer_cover"
                                                        value={layer.layer_cover}
                                                        onChange={e => handleLayerChange(section._id, layer._id, 'layer_cover', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-1 d-flex align-items-end">
                                                    <button type="button" className="btn btn-sm btn-danger w-100" onClick={() => removeLayer(section._id, layer._id)}>X</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {section.treaty_type_specific === 'Surplus' && (
                                    <div className="mb-3 border-top pt-3">
                                        <h6 className="d-flex justify-content-between align-items-center">
                                            Lines
                                            <button type="button" className="btn btn-sm btn-info" onClick={() => addLine(section._id)}>
                                                Add Line
                                            </button>
                                        </h6>
                                        {section.lines.length === 0 && <p className="text-muted small">No lines defined for this Surplus section.</p>}
                                        {section.lines.map((line) => (
                                            <div key={line._id} className="row g-2 mb-2 bg-light p-2 rounded align-items-end">
                                                <div className="col-md-3">
                                                    <label className="form-label small">Line Type</label>
                                                    <select className="form-select form-select-sm"
                                                        name="line_type"
                                                        value={line.line_type}
                                                        onChange={e => handleLineChange(section._id, line._id, 'line_type', e.target.value)}
                                                        required
                                                    >
                                                        <option value="">Select Type</option>
                                                        <option value="Individual">Individual</option>
                                                        <option value="Group">Group</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="form-label small">Deductible</label>
                                                    <input type="number" step="0.01" className="form-control form-control-sm"
                                                        name="deductible"
                                                        value={line.deductible}
                                                        onChange={e => handleLineChange(section._id, line._id, 'deductible', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="form-label small">Multiplier</label>
                                                    <input type="number" className="form-control form-control-sm"
                                                        name="multiplier"
                                                        value={line.multiplier}
                                                        onChange={e => handleLineChange(section._id, line._id, 'multiplier', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-md-2">
                                                    <label className="form-label small">Layer Cover</label>
                                                    <input type="number" step="0.01" className="form-control form-control-sm"
                                                        name="layer_cover"
                                                        value={line.layer_cover}
                                                        onChange={e => handleLineChange(section._id, line._id, 'layer_cover', e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-1 d-flex align-items-end">
                                                    <button type="button" className="btn btn-sm btn-danger w-100" onClick={() => removeLine(section._id, line._id)}>X</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="mb-3 border-top pt-3">
                                    <h6 className="d-flex justify-content-between align-items-center">
                                        Limits
                                        <button type="button" className="btn btn-sm btn-info" onClick={() => addLimit(section._id)}>
                                            Add Limit
                                        </button>
                                    </h6>
                                    {section.limits.length === 0 && <p className="text-muted small">No limits defined for this section.</p>}
                                    {section.limits.map((limit) => (
                                        <div key={limit._id} className="row g-2 mb-2 bg-light p-2 rounded align-items-end">
                                            <div className="col-md-4">
                                                <label className="form-label small">Limit Type</label>
                                                <select className="form-select form-select-sm"
                                                    name="limit_type"
                                                    value={limit.limit_type}
                                                    onChange={e => handleLimitChange(section._id, limit._id, 'limit_type', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Type</option>
                                                    <option value="Free Cover Limit">Free Cover Limit</option>
                                                    <option value="Automatic Acceptance Limit">Automatic Acceptance Limit</option>
                                                </select>
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label small">Sub Type (Optional)</label>
                                                <select className="form-select form-select-sm"
                                                    name="sub_type"
                                                    value={limit.sub_type || ''}
                                                    onChange={e => handleLimitChange(section._id, limit._id, 'sub_type', e.target.value)}
                                                >
                                                    <option value="">None</option>
                                                    <option value="Individual">Individual</option>
                                                    <option value="Group">Group</option>
                                                </select>
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Amount</label>
                                                <input type="number" step="0.01" className="form-control form-control-sm"
                                                    name="amount"
                                                    value={limit.amount}
                                                    onChange={e => handleLimitChange(section._id, limit._id, 'amount', e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-1 d-flex align-items-end">
                                                <button type="button" className="btn btn-sm btn-danger w-100" onClick={() => removeLimit(section._id, limit._id)}>X</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="text-end mt-4">
                            <button
                                type="submit"
                                className="btn btn-primary me-2"
                                disabled={isSaving || newTreaty.sections.some(sec => !sec.selectedProductId && !sec.selectedCategoryId)}
                                style={{ opacity: isSaving ? 0.7 : 1 }}
                            >
                                {isSaving ? 'Saving Treaty...' : (editingTreatyId ? 'Update Treaty' : 'Save Treaty')}
                            </button>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handleToggleCreate}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </DashboardLayout>
    );
};

export default TreatyManager;