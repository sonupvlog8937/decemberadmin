import React, { useContext, useEffect, useState } from 'react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { FiCheckCircle, FiMapPin, FiPhone } from 'react-icons/fi';
import { fetchDataFromApi, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  crispInputStyle,
  crispSelectSx,
} from '../../Components/AdminModalKit';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];

const AddAddress = () => {
  const context = useContext(MyContext);
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [formFields, setFormFields] = useState({
    address_line1: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    mobile: '',
    status: true,
    userId: context?.userData?._id || '',
    selected: false,
  });

  useEffect(() => {
    setFormFields((prev) => ({
      ...prev,
      userId: context?.userData?._id || prev.userId,
    }));
  }, [context?.userData]);

  const onChangeInput = (e) => {
    const { name, value } = e.target;
    setFormFields((prev) => ({
      ...prev,
      [name]: name === 'pincode' ? value.replace(/\D/g, '').slice(0, 6) : value,
    }));
  };

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleReset = () => {
    setPhone('');
    setFormFields({
      address_line1: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
      mobile: '',
      status: true,
      userId: context?.userData?._id || '',
      selected: false,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFields.address_line1.trim()) {
      context?.alertBox?.('error', 'Please enter Address Line 1');
      return;
    }
    if (!formFields.city.trim()) {
      context?.alertBox?.('error', 'Please enter city name');
      return;
    }
    if (!formFields.state.trim()) {
      context?.alertBox?.('error', 'Please enter state');
      return;
    }
    if (!formFields.pincode.trim()) {
      context?.alertBox?.('error', 'Please enter pincode');
      return;
    }
    if (!formFields.country.trim()) {
      context?.alertBox?.('error', 'Please enter country');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      context?.alertBox?.('error', 'Please enter a valid mobile number');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        ...formFields,
        address_line1: formFields.address_line1.trim(),
        city: formFields.city.trim(),
        state: formFields.state.trim(),
        country: formFields.country.trim(),
        mobile: phone,
      };

      const res = await postData('/api/address/add', payload, { withCredentials: true });
      if (res?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to save address');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || res?.message || 'Address added successfully');
      if (context?.userData?._id) {
        const listRes = await fetchDataFromApi(`/api/address/get?userId=${context.userData._id}`);
        if (listRes?.data) context?.setAddress?.(listRes.data);
      }
      handleClose();
    } catch (err) {
      console.error('Add address error:', err);
      context?.alertBox?.('error', 'Unable to save address. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Address Book"
      badgeIcon={<FiMapPin size={12} />}
      title="Add Delivery / Pickup Address"
      subtitle="Save a verified address with Indian state suggestions and live card preview."
      gradient="linear-gradient(120deg, #0ea5e9 0%, #10b981 55%, #4f46e5 100%)"
      submitLabel="Save Address"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={handleReset}
      footerInfo={formFields.status ? 'Status: Active address' : 'Status: Inactive address'}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.5fr) minmax(260px, 1fr)',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiMapPin style={{ color: '#0ea5e9' }} /> Address Details
              </h2>
              <p className="ak-card-sub">Fill in street, city, state, pincode and contact phone.</p>
            </div>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <ModalField label="Address Line 1" required>
                <input
                  type="text"
                  name="address_line1"
                  value={formFields.address_line1}
                  onChange={onChangeInput}
                  placeholder="House / Street / Landmark"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField label="City" required>
                <input
                  type="text"
                  name="city"
                  value={formFields.city}
                  onChange={onChangeInput}
                  placeholder="e.g. Patna, Mumbai, Bengaluru"
                  style={crispInputStyle}
                />
              </ModalField>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
              <ModalField label="State" required>
                <input
                  type="text"
                  name="state"
                  list="zd-indian-states"
                  value={formFields.state}
                  onChange={onChangeInput}
                  placeholder="Select or type state"
                  style={crispInputStyle}
                />
                <datalist id="zd-indian-states">
                  {INDIAN_STATES.map((st) => (
                    <option value={st} key={st} />
                  ))}
                </datalist>
              </ModalField>

              <ModalField label="Pincode" required counter={`${formFields.pincode.length}/6`}>
                <input
                  type="text"
                  inputMode="numeric"
                  name="pincode"
                  value={formFields.pincode}
                  onChange={onChangeInput}
                  placeholder="e.g. 800001"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField label="Country" required>
                <input
                  type="text"
                  name="country"
                  value={formFields.country}
                  onChange={onChangeInput}
                  placeholder="India"
                  style={crispInputStyle}
                />
              </ModalField>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <ModalField label="Mobile Number" required>
                <PhoneInput
                  defaultCountry="in"
                  value={phone}
                  disabled={isLoading}
                  onChange={(val) => {
                    setPhone(val);
                    setFormFields((prev) => ({ ...prev, mobile: val }));
                  }}
                />
              </ModalField>

              <ModalField label="Status">
                <Select
                  size="small"
                  fullWidth
                  value={formFields.status}
                  onChange={(e) =>
                    setFormFields((prev) => ({ ...prev, status: e.target.value }))
                  }
                  sx={crispSelectSx}
                >
                  <MenuItem value={true}>Active</MenuItem>
                  <MenuItem value={false}>Inactive</MenuItem>
                </Select>
              </ModalField>
            </div>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#10b981', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">Live Address Preview</h2>
              <p className="ak-card-sub">Formatted label card.</p>
            </div>
            <span className={`ak-chip ${formFields.status ? 'green' : 'slate'}`} style={{ borderRadius: 4 }}>
              <FiCheckCircle /> {formFields.status ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="ak-card-body">
            <div
              style={{
                border: '1px solid #a7f3d0',
                borderRadius: 5,
                padding: 15,
                background: 'linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0f172a' }}>
                {formFields.address_line1.trim() || 'House / Street / Landmark'}
              </div>
              <div style={{ fontSize: 12.5, color: '#334155', fontWeight: 600 }}>
                {[formFields.city.trim(), formFields.state.trim()].filter(Boolean).join(', ') || 'City, State'}
                {formFields.pincode ? ` - ${formFields.pincode}` : ''}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                {formFields.country.trim() || 'India'}
              </div>
              <div
                style={{
                  marginTop: 6,
                  paddingTop: 8,
                  borderTop: '1px solid #cbd5e1',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#0369a1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <FiPhone size={12} /> {phone || '+91 XXXXX XXXXX'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default AddAddress;
