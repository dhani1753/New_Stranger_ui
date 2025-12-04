import React from "react";

const DataTable = ({ 
  columns, 
  data,
  className = '',
  headerClassName = '',
  rowClassName = '' 
}) => {
  return (
    <div className="relative overflow-x-auto">
      <table className={`w-full border border-white text-left ${className}`}>
        <thead className="sticky top-0 z-10">
          <tr className={`bg-[#6F5FE7] text-white ${headerClassName}`}>
            {columns.map((col, index) => (
              <th 
                key={index} 
                className="p-4 text-center border border-white font-semibold bg-[#6F5FE7]"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={row._id || rowIndex} 
              className={`border border-gray-600 hover:bg-gray-700/50 transition-colors ${rowClassName}`}
            >
              {columns.map((col, colIndex) => (
                <td 
                  key={colIndex} 
                  className="p-4 text-center border border-white"
                >
                  {col.render ? col.render(row, rowIndex) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;