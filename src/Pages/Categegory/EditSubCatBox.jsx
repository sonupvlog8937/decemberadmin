import React, { useContext, useEffect, useState } from 'react';
import { MdOutlineModeEdit } from 'react-icons/md';
import { FaRegTrashAlt } from 'react-icons/fa';
import { FiCheck, FiX } from 'react-icons/fi';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import { MyContext } from '../../App';
import { deleteData, editData, deleteImages } from '../../utils/api';
import { ModalMediaManager, crispSelectSx } from '../../Components/AdminModalKit';

export const EditSubCatBox = (props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectVal, setSelectVal] = useState('');
  const [name, setName] = useState('');
  const [previews, setPreviews] = useState([]);

  const context = useContext(MyContext);

  useEffect(() => {
    setName(props?.name || '');
    setSelectVal(props?.selectedCat || '');
    setPreviews(Array.isArray(props?.images) ? props.images : []);
  }, [props?.id, props?.name, props?.selectedCat, props?.images]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      context?.alertBox?.('error', 'Please enter category name');
      return;
    }

    const parentItem = (props?.catData || []).find((c) => c?._id === selectVal);
    const parentCatName = parentItem?.name || props?.selectedCatName || null;

    setIsLoading(true);
    try {
      const res = await editData(`/api/category/${props?.id}`, {
        name: cleanName,
        images: previews,
        parentId: selectVal || null,
        parentCatName,
      });

      if (res?.error === true || res?.data?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to update category');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || 'Category updated');
      context?.getCat?.();
      setEditMode(false);
    } catch (err) {
      console.error('Edit sub category error:', err);
      context?.alertBox?.('error', 'Unable to update category');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (context?.userData?.role !== 'ADMIN') {
      context?.alertBox?.('error', 'Only admin can delete categories');
      return;
    }
    if (!window.confirm(`Delete "${props?.name}"? This cannot be undone.`)) return;

    try {
      await deleteData(`/api/category/${props?.id}`);
      context?.alertBox?.('success', 'Category deleted');
      context?.getCat?.();
    } catch (err) {
      console.error('Delete category error:', err);
      context?.alertBox?.('error', 'Failed to delete category');
    }
  };

  if (!editMode) {
    return (
      <div
        className="w-full flex items-center gap-3 px-3 py-2"
        style={{ borderRadius: 4 }}
      >
        {previews[0] ? (
          <img
            src={previews[0]}
            alt={props?.name || ''}
            style={{
              width: 30,
              height: 30,
              borderRadius: 4,
              objectFit: 'cover',
              border: '1px solid #cbd5e1',
              flexShrink: 0,
            }}
          />
        ) : (
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 4,
              background: '#eef2ff',
              color: '#4f46e5',
              fontSize: 12,
              fontWeight: 800,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            {String(props?.name || '?').slice(0, 1).toUpperCase()}
          </span>
        )}
        <span style={{ fontWeight: 600, fontSize: 13.5, color: '#0f172a' }}>
          {props?.name}
        </span>
        <div className="flex items-center ml-auto gap-1.5">
          <button
            type="button"
            className="ak-ico-btn edit"
            title="Edit"
            onClick={() => setEditMode(true)}
            style={{ borderRadius: 4 }}
          >
            <MdOutlineModeEdit size={15} />
          </button>
          <button
            type="button"
            className="ak-ico-btn del"
            title="Delete"
            onClick={handleDelete}
            style={{ borderRadius: 4 }}
          >
            <FaRegTrashAlt size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="w-full p-3"
      onSubmit={handleSubmit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setEditMode(false);
      }}
      style={{
        background: '#f8fafc',
        border: '1px solid #c7d2fe',
        borderRadius: 5,
      }}
    >
      <div className="flex flex-wrap items-center gap-2.5 mb-3">
        <div style={{ minWidth: 160, flex: '0 0 auto' }}>
          <Select
            size="small"
            fullWidth
            value={selectVal}
            onChange={(e) => setSelectVal(e.target.value)}
            displayEmpty
            sx={{ ...crispSelectSx, height: 34 }}
          >
            {(props?.catData || []).map((item) => (
              <MenuItem value={item?._id} key={item?._id}>
                {item?.name}
              </MenuItem>
            ))}
          </Select>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          style={{
            flex: '1 1 180px',
            height: 34,
            border: '1px solid #cbd5e1',
            borderRadius: 4,
            padding: '0 10px',
            fontSize: 13,
            background: '#fff',
            outline: 'none',
          }}
        />

        <div className="flex items-center gap-1.5">
          <button
            type="submit"
            disabled={isLoading}
            className="ak-btn sm primary"
            style={{ borderRadius: 4, height: 34 }}
          >
            {isLoading ? <CircularProgress size={14} color="inherit" /> : <><FiCheck /> Save</>}
          </button>
          <button
            type="button"
            className="ak-btn sm"
            onClick={() => setEditMode(false)}
            style={{ borderRadius: 4, height: 34 }}
          >
            <FiX /> Cancel
          </button>
        </div>
      </div>

      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
          Category Images (Optional)
        </div>
        <ModalMediaManager
          images={previews}
          onChange={setPreviews}
          uploadUrl="/api/category/uploadImages"
          deleteImageFn={deleteImages}
          deleteUrlBase="/api/category/deteleImage"
          multiple={true}
          maxImages={4}
          accent="#4f46e5"
          label="Upload"
          subLabel={false}
          allowUrlPaste={false}
          alertBox={context?.alertBox}
        />
      </div>
    </form>
  );
};

export default EditSubCatBox;
