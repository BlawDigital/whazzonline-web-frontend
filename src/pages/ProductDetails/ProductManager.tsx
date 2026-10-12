import React, { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';

export default function ProductManager() {
  const [basicInfo, setBasicInfo] = useState({
    importSource: '',
    productName: '',
    category: '',
    description: ''
  });

  const [pricing, setPricing] = useState({
    price: '',
    stock: '',
    lowStockAlert: false
  });

  const [variants, setVariants] = useState([
    { color: '', size: '', inStock: true },
  ]);

  const [images, setImages] = useState<string[]>([]);

  const addVariant = () => {
    setVariants([...variants, { color: '', size: '', inStock: true }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const addImage = () => {
    setImages([...images, '']);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Main Container */}
        <div className="flex flex-col gap-16 items-center">
          {/* Two Column Layout */}
          <div className="flex flex-row gap-24 w-full max-w-6xl">
            
            {/* Left Panel - Basic Information */}
            <div className="flex-1 border border-gray-300 rounded-3xl p-8 h-full">
              <div className="flex flex-col gap-8">
                
                {/* Section Title */}
                <h2 className="text-2xl font-normal text-gray-900 font-poppins">Basic Information</h2>
                
                {/* Form Fields */}
                <div className="flex flex-col gap-6">
                  
                  {/* Import Source */}
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-normal text-gray-900 font-poppins">
                      Scan business cards, import from LinkedIn, Instagram
                    </label>
                    <div className="relative">
                      <select
                        value={basicInfo.importSource}
                        onChange={(e) => setBasicInfo({ ...basicInfo, importSource: e.target.value })}
                        className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins appearance-none pr-12"
                      >
                        <option value="">Select source</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="instagram">Instagram</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-gray-600 pointer-events-none" />
                    </div>
                  </div>

                  {/* Two Column Fields */}
                  <div className="flex flex-row gap-6">
                    {/* Category */}
                    <div className="flex-1 flex flex-col gap-2">
                      <label className="text-sm font-normal text-gray-900 font-poppins">Category</label>
                      <div className="relative">
                        <select className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins appearance-none pr-12">
                          <option>Select category</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-gray-600 pointer-events-none" />
                      </div>
                    </div>

                    {/* Sub Category */}
                    <div className="flex-1 flex flex-col gap-2">
                      <label className="text-sm font-normal text-gray-900 font-poppins">Sub Category</label>
                      <div className="relative">
                        <select className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins appearance-none pr-12">
                          <option>Select sub-category</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-gray-600 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Product Name */}
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-normal text-gray-900 font-poppins">Product Name</label>
                    <input
                      type="text"
                      value={basicInfo.productName}
                      onChange={(e) => setBasicInfo({ ...basicInfo, productName: e.target.value })}
                      className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-900 font-poppins"
                      placeholder="Enter product name"
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-normal text-gray-900 font-poppins">Description</label>
                    <textarea
                      value={basicInfo.description}
                      onChange={(e) => setBasicInfo({ ...basicInfo, description: e.target.value })}
                      className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins h-40"
                      placeholder="Enter product description"
                    />
                  </div>

                  {/* Add Specification Button */}
                  <div className="flex items-center justify-center">
                    <div className="flex items-center gap-2 bg-white rounded-lg px-7 py-2 shadow-md">
                      <Plus className="w-3 h-3 text-gray-600" />
                      <span className="text-xs font-normal text-gray-900 font-poppins">Add Specification</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Right Panel - Pricing & Inventory */}
            <div className="flex-1 border border-gray-300 rounded-3xl p-8 h-full">
              <div className="flex flex-col gap-8">
                
                {/* Section Title */}
                <h2 className="text-2xl font-normal text-gray-900 font-poppins">Pricing & Inventory</h2>
                
                {/* Form Fields */}
                <div className="flex flex-col gap-6">
                  
                  {/* Price */}
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-normal text-gray-900 font-poppins">Price</label>
                    <input
                      type="text"
                      value={pricing.price}
                      onChange={(e) => setPricing({ ...pricing, price: e.target.value })}
                      className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins"
                      placeholder="₦0"
                    />
                  </div>

                  {/* Price Suggestion Box */}
                  <div className="bg-green-50 rounded-2xl p-5">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-base font-medium text-gray-900 font-poppins">Price suggestion</span>
                      </div>
                      <p className="text-sm text-gray-600 font-poppins leading-6">
                        75% of vendors that sell similar product sells at average price of #23,000
                      </p>
                    </div>
                  </div>

                  {/* Stock and Low Stock Alert */}
                  <div className="flex flex-row justify-end gap-4">
                    <div className="flex-1 flex flex-col gap-2">
                      <label className="text-sm font-normal text-gray-900 font-poppins">Stock</label>
                      <input
                        type="text"
                        value={pricing.stock}
                        onChange={(e) => setPricing({ ...pricing, stock: e.target.value })}
                        className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins"
                        placeholder="0"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-normal text-gray-900 font-poppins">Low Stock Alert</label>
                      <button
                        onClick={() => setPricing({ ...pricing, lowStockAlert: !pricing.lowStockAlert })}
                        className={`w-11 h-7 rounded-full transition-colors ${
                          pricing.lowStockAlert ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                            pricing.lowStockAlert ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Quantity Fields */}
                  <div className="flex flex-row gap-3">
                    <input
                      type="number"
                      className="w-32 bg-gray-100 rounded-lg p-4 text-center text-gray-600 font-poppins"
                      placeholder="0"
                    />
                    <input
                      type="text"
                      className="flex-1 bg-gray-100 rounded-lg p-4 text-center text-gray-900 font-poppins"
                      placeholder="-"
                    />
                    <button className="w-32 bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                      <Plus className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>

                </div>

                {/* Product Variants Section */}
                <div className="flex flex-col gap-6 mt-8 border-t border-gray-200 pt-8">
                  <h3 className="text-2xl font-normal text-gray-900 font-poppins">Product Variants</h3>
                  
                  <div className="flex flex-col gap-6">
                    {variants.map((variant, index) => (
                      <div key={index} className="flex flex-row justify-end gap-3 items-end">
                        
                        {/* Color */}
                        <div className="flex-1 flex flex-col gap-2">
                          <label className="text-xs font-normal text-gray-700 font-poppins">Color</label>
                          <div className="relative">
                            <select className="w-full bg-gray-100 rounded-lg p-4 text-sm text-gray-600 font-poppins appearance-none pr-12">
                              <option>Select color</option>
                            </select>
                            <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-gray-600 pointer-events-none" />
                          </div>
                        </div>

                        {/* Size */}
                        <div className="w-24 flex flex-col gap-2">
                          <label className="text-xs font-normal text-gray-700 font-poppins">Size</label>
                          <input
                            type="text"
                            className="w-full bg-gray-100 rounded-lg p-4 text-center text-gray-900 font-poppins"
                            placeholder="0"
                          />
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => removeVariant(index)}
                          className="w-11 h-8 bg-gray-100 rounded-md flex items-center justify-center hover:bg-gray-200 transition"
                        >
                          <Trash2 className="w-6 h-6 text-red-500" />
                        </button>
                      </div>
                    ))}

                    {/* Add Variant Button */}
                    <div className="flex justify-end">
                      <button
                        onClick={addVariant}
                        className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-3 hover:bg-gray-200 transition"
                      >
                        <Plus className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Image Upload Section */}
          <div className="w-full max-w-6xl">
            <div className="flex flex-col gap-6">
              <h3 className="text-sm font-normal text-gray-900 font-poppins">Product Images</h3>
              
              <div className="flex flex-row gap-2">
                {images.map((_, index) => (
                  <div
                    key={index}
                    className="w-42 h-42 bg-gray-100 border-4 border-white rounded-2xl flex items-center justify-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Plus className="w-9 h-9 text-gray-600" />
                      <span className="text-sm text-gray-600 font-poppins">Add image</span>
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={addImage}
                  className="w-42 h-42 bg-gray-200 border-4 border-white rounded-2xl flex items-center justify-center hover:bg-gray-300 transition"
                >
                  <Plus className="w-9 h-9 text-gray-600" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row gap-4">
                <button className="flex-1 bg-gray-100 rounded-full px-7 py-4 text-center text-base font-normal text-gray-900 font-poppins hover:bg-gray-200 transition">
                  Preview Product
                </button>
                <button className="flex-1 bg-green-500 rounded-full px-7 py-4 text-center text-base font-normal text-white font-poppins hover:bg-green-600 transition">
                  Publish Product
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}