import React, { useState, useEffect } from 'react';
import DashboardLayout from "@components/layout";

import { formatCurrency } from '@components/formatCurrency'; 

import { fetchData, API_BASE_URL, } from '@utils/api';

import { formatPolicyDate } from "@components/formatDate";

import Link from "next/link";





const PoliciesPage = () => {

  const [products, setProducts] = useState([]);
  const [totalParents, setTotalParents] = useState(0);
  const [totalChildren, setTotalChildren] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await fetchData("products");
        if (Array.isArray(data)) {
          // Filter products where parent_id is null (parent products)
          const parentProducts = data.filter((product) => product.parent_id === null);
  
          // Map each parent product to include its individual child count
          const productsWithChildrenCount = parentProducts.map((product) => ({
            ...product,
            childCount: data.filter((child) => child.parent_id === product.id).length,
          }));
  
          // Calculate the total number of child products
          const totalChildrenCount = productsWithChildrenCount.reduce(
            (total, product) => total + product.childCount, 0
          );
  
          setProducts(productsWithChildrenCount);
          setTotalParents(parentProducts.length);
          setTotalChildren(totalChildrenCount);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
  
    fetchProducts();
  }, []);

return (
    <DashboardLayout>
 
 <div className="content-wrapper">


<div className="container-xxl flex-grow-1 container-p-y">
  <div className="app-academy">
    






    <div className="card mb-6">
      <div className="card-header d-flex flex-wrap justify-content-between gap-4">
        <div className="card-title mb-0 me-1">
          <h5 className="mb-0">All Policies</h5>
          <p className="mb-0 text-body">
            {totalParents} Policies Found
          </p>
        </div>
      </div>
      <div className="card-body mt-1">
        <div className="row gy-6 mb-6">
          {products.map((product, index) => (
            <div className="col-sm-6 col-lg-4" key={product.id}>
              <div className="card p-2 h-100 shadow-none border rounded-3">
                <div className="rounded-4 text-center mb-5">
                  <a href="#">
                    <img
                      className="img-fluid"
                      src={product.image}
                      alt={product.name}
                    />
                  </a>
                </div>
                <div className="card-body p-3 pt-0">
                  <a href="#" className="h5">
                    {product.name}
                  </a>
                  <p className="mt-1">{product.description}</p>
                  <p className="d-flex align-items-center mb-1">
                    <i className="ri-time-line ri-20px me-1"></i>
                    {product.childCount} Products
                  </p>
              
                  <div className="d-flex flex-column flex-md-row gap-4 text-nowrap mt-4">
                    
                    <Link 
  href={`products/${product.name.toLowerCase().replace(/\s+/g, "-")}?id=${product.id}`} 
  className="w-100 btn btn-outline-primary d-flex align-items-center"
>
  <span className="me-2">Buy Now</span>
  <i className="ri-arrow-right-line ri-16px lh-1 scaleX-n1-rtl"></i>
</Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>






  
  </div>
</div>

</div>

    </DashboardLayout>
  );
};

export default PoliciesPage;
