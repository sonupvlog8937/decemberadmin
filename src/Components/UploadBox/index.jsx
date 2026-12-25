import React, { useContext, useState } from 'react';
import { FaRegImages } from "react-icons/fa6";
import { uploadImages } from '../../utils/api.js';
import { compressImageFile } from '../../utils/compressImage.js';
import { MyContext } from '../../App';
import CircularProgress from '@mui/material/CircularProgress';

const VALID_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const UploadBox = (props) => {
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const context = useContext(MyContext);

  const processFiles = async (fileList, apiEndPoint) => {
    try {
      const files = Array.from(fileList || []);
      if (!files.length) return;

      setUploading(true);
      const formdata = new FormData();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file || !VALID_TYPES.has(file.type)) {
          context?.alertBox?.("error", "Please select a valid JPG, PNG, WebP or SVG image file.");
          setUploading(false);
          return;
        }

        try {
          const compressedFile = await compressImageFile(file, { minKB: 100, maxKB: 200 });
          formdata.append('images', compressedFile);
        } catch (compressionError) {
          console.error('Compression failed, using original:', compressionError);
          formdata.append('images', file);
        }
      }

      const res = await uploadImages(apiEndPoint, formdata);
      if (Array.isArray(res?.data?.images) && res.data.images.length) {
        props.setPreviewsFun(res.data.images);
      } else if (res?.data?.error || res?.error) {
        context?.alertBox?.("error", res?.data?.message || res?.message || "Image upload failed.");
      }
    } catch (error) {
      console.log(error);
      context?.alertBox?.("error", "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const onChangeFile = async (e, apiEndPoint) => {
    await processFiles(e.target.files, apiEndPoint);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (uploading) return;
    await processFiles(e.dataTransfer?.files, props?.url);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="uploadBox p-3 overflow-hidden h-[150px] w-full cursor-pointer flex items-center justify-center flex-col relative transition-all"
      style={{
        borderRadius: 5,
        border: isDragOver ? '1.5px dashed #ec4899' : '1.5px dashed #94a3b8',
        background: isDragOver
          ? 'linear-gradient(135deg, #eef2ff 0%, #fdf2f8 100%)'
          : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        boxShadow: isDragOver ? '0 0 0 3px rgba(236,72,153,0.14)' : 'none',
      }}
    >
      {uploading ? (
        <>
          <CircularProgress size={26} style={{ color: '#4f46e5' }} />
          <h4 className="text-center text-[11.5px] font-[700] text-indigo-700 mt-2">
            Compressing &amp; Uploading...
          </h4>
        </>
      ) : (
        <>
          <div
            className="pointer-events-none flex items-center justify-center mb-1.5"
            style={{
              width: 38,
              height: 38,
              borderRadius: 4,
              background: isDragOver
                ? 'linear-gradient(135deg, #6366f1, #ec4899)'
                : '#eef2ff',
              color: isDragOver ? '#fff' : '#4f46e5',
            }}
          >
            <FaRegImages className="text-[19px]" />
          </div>
          <h4 className="text-[12.5px] font-[700] text-slate-800 pointer-events-none text-center">
            {isDragOver ? 'Drop image here' : props.label || "Image Upload"}
          </h4>
          {props.subLabel !== false && (
            <span className="text-[10px] text-slate-500 pointer-events-none text-center mt-0.5 leading-tight">
              {props.subLabel || "Drag & drop or click • Auto 100–200 KB"}
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            multiple={props.multiple !== undefined ? props.multiple : false}
            className="absolute top-0 left-0 w-full h-full z-50 opacity-0 cursor-pointer"
            onChange={(e) => onChangeFile(e, props?.url)}
            name={props?.name}
          />
        </>
      )}
    </div>
  );
};

export default UploadBox;
