'use client'; 

import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { marineClaimSchema } from '@components/schemas/marineClaimSchema'; // Adjust path as needed
import styles from '@components/styles/MarineClaimForm.module.css'; // Create this CSS module later

const MarineClaimForm = () => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(marineClaimSchema),
    defaultValues: {
      claimItems: [{ quantity: 1, description: '', datePlaceOfPurchase: '', pricePaid: 0, valueBeforeLoss: 0, amountClaimedItem: 0 }],
      otherInsurance: 'no', // Default to 'no'
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "claimItems",
  });

  const otherInsuranceWatched = watch('otherInsurance');

  const onSubmit = async (data) => {
    console.log('Form Data Submitted:', data);
    // Here you would typically send this data to your API
    alert('Form submitted! Check console for data.');
  };

  return (
    <div className={styles.container}>
      <h1>Marine Claim Form</h1>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {/* INSURED DETAILS */}
        <div className={styles.section}>
          <h2>Insured Details</h2>
          <div className={styles.formGroup}>
            <label htmlFor="insuredName">Insured Name in Full:</label>
            <input id="insuredName" {...register('insuredName')} />
            {errors.insuredName && <p className={styles.error}>{errors.insuredName.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="addressTel">Address & Tel. No.:</label>
            <input id="addressTel" {...register('addressTel')} />
            {errors.addressTel && <p className={styles.error}>{errors.addressTel.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="businessOfInsured">Business of Insured:</label>
            <input id="businessOfInsured" {...register('businessOfInsured')} />
            {errors.businessOfInsured && <p className={styles.error}>{errors.businessOfInsured.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="policyNo">Policy No.:</label>
            <input id="policyNo" {...register('policyNo')} />
            {errors.policyNo && <p className={styles.error}>{errors.policyNo.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="natureOfGoods">Nature of Goods:</label>
            <input id="natureOfGoods" {...register('natureOfGoods')} />
            {errors.natureOfGoods && <p className={styles.error}>{errors.natureOfGoods.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="countryOfOrigin">Country of Origin:</label>
            <input id="countryOfOrigin" {...register('countryOfOrigin')} />
            {errors.countryOfOrigin && <p className={styles.error}>{errors.countryOfOrigin.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="destinationOfGoods">Destination of Goods:</label>
            <input id="destinationOfGoods" {...register('destinationOfGoods')} />
            {errors.destinationOfGoods && <p className={styles.error}>{errors.destinationOfGoods.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="carrierNameAddress">Name & Address of Carrier:</label>
            <input id="carrierNameAddress" {...register('carrierNameAddress')} />
            {errors.carrierNameAddress && <p className={styles.error}>{errors.carrierNameAddress.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="natureOfContract">Nature of Contract (if printed enclose copy):</label>
            <input id="natureOfContract" {...register('natureOfContract')} />
            {errors.natureOfContract && <p className={styles.error}>{errors.natureOfContract.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="dateGoodsDelivered">Date Goods Were Delivered:</label>
            <input type="date" id="dateGoodsDelivered" {...register('dateGoodsDelivered')} />
            {errors.dateGoodsDelivered && <p className={styles.error}>{errors.dateGoodsDelivered.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="valueOfConsignment">Value of Consignment:</label>
            <input type="number" id="valueOfConsignment" {...register('valueOfConsignment', { valueAsNumber: true })} />
            {errors.valueOfConsignment && <p className={styles.error}>{errors.valueOfConsignment.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="lossDiscoveryPoint">At what point was the loss discovered?:</label>
            <textarea id="lossDiscoveryPoint" {...register('lossDiscoveryPoint')} rows={3}></textarea>
            {errors.lossDiscoveryPoint && <p className={styles.error}>{errors.lossDiscoveryPoint.message}</p>}
          </div>
        </div>

        {/* CIRCUMSTANCES OF LOSS */}
        <div className={styles.section}>
          <h2>Circumstances of Loss</h2>
          <div className={styles.formGroup}>
            <textarea id="circumstancesOfLoss" {...register('circumstancesOfLoss')} rows={8}></textarea>
            {errors.circumstancesOfLoss && <p className={styles.error}>{errors.circumstancesOfLoss.message}</p>}
          </div>
        </div>

        {/* CLAIM DETAILS */}
        <div className={styles.section}>
          <h2>Claim Details</h2>
          <div className={styles.formGroup}>
            <label htmlFor="amountOfClaim">Amount of Claim:</label>
            <input type="number" id="amountOfClaim" {...register('amountOfClaim', { valueAsNumber: true })} />
            {errors.amountOfClaim && <p className={styles.error}>{errors.amountOfClaim.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="valueOfSalvage">Value of Salvage (if any):</label>
            <input type="number" id="valueOfSalvage" {...register('valueOfSalvage', { valueAsNumber: true })} />
            {errors.valueOfSalvage && <p className={styles.error}>{errors.valueOfSalvage.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="consignmentConditionReceived">Condition of Consignment when Received:</label>
            <input id="consignmentConditionReceived" {...register('consignmentConditionReceived')} />
            {errors.consignmentConditionReceived && <p className={styles.error}>{errors.consignmentConditionReceived.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="claimAgainstCarrier">If claim for recovery made against carrier or third parties give particulars and result (correspondences should be attached to this form):</label>
            <textarea id="claimAgainstCarrier" {...register('claimAgainstCarrier')} rows={3}></textarea>
            {errors.claimAgainstCarrier && <p className={styles.error}>{errors.claimAgainstCarrier.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label>Is there any other insurance covering the loss?</label>
            <div>
              <input type="radio" id="otherInsuranceYes" value="yes" {...register('otherInsurance')} />
              <label htmlFor="otherInsuranceYes">Yes</label>
              <input type="radio" id="otherInsuranceNo" value="no" {...register('otherInsurance')} />
              <label htmlFor="otherInsuranceNo">No</label>
            </div>
            {errors.otherInsurance && <p className={styles.error}>{errors.otherInsurance.message}</p>}
          </div>

          {otherInsuranceWatched === 'yes' && (
            <div className={styles.formGroup}>
              <label htmlFor="otherInsuranceDetails">If so, state the nature of cover & company interested:</label>
              <textarea id="otherInsuranceDetails" {...register('otherInsuranceDetails')} rows={2}></textarea>
              {errors.otherInsuranceDetails && <p className={styles.error}>{errors.otherInsuranceDetails.message}</p>}
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="marineCertificateNo">Marine certificate number:</label>
            <input id="marineCertificateNo" {...register('marineCertificateNo')} />
            {errors.marineCertificateNo && <p className={styles.error}>{errors.marineCertificateNo.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="marineCertificateDate">Marine certificate date:</label>
            <input type="date" id="marineCertificateDate" {...register('marineCertificateDate')} />
            {errors.marineCertificateDate && <p className={styles.error}>{errors.marineCertificateDate.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="natureOfInterest">Nature of your interest (sole owner, holding property in trust, on commission, or otherwise):</label>
            <textarea id="natureOfInterest" {...register('natureOfInterest')} rows={3}></textarea>
            {errors.natureOfInterest && <p className={styles.error}>{errors.natureOfInterest.message}</p>}
          </div>
        </div>

        {/* PARTICULARS OF THE CLAIM TABLE */}
        <div className={styles.section}>
          <h2>Particulars of the Claim</h2>
          <table className={styles.claimTable}>
            <thead>
              <tr>
                <th>Quantity</th>
                <th>Description of the Property</th>
                <th>Date and Place of Purchase</th>
                <th>Price Paid (N)</th>
                <th>Value Immediately Before the Loss</th>
                <th>Amount Claimed (N)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((item, index) => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="number"
                      {...register(`claimItems.${index}.quantity`, { valueAsNumber: true })}
                      className={errors.claimItems?.[index]?.quantity ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.quantity && <p className={styles.errorSmall}>{errors.claimItems[index].quantity?.message}</p>}
                  </td>
                  <td>
                    <input
                      type="text"
                      {...register(`claimItems.${index}.description`)}
                      className={errors.claimItems?.[index]?.description ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.description && <p className={styles.errorSmall}>{errors.claimItems[index].description?.message}</p>}
                  </td>
                  <td>
                    <input
                      type="date"
                      {...register(`claimItems.${index}.datePlaceOfPurchase`)}
                      className={errors.claimItems?.[index]?.datePlaceOfPurchase ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.datePlaceOfPurchase && <p className={styles.errorSmall}>{errors.claimItems[index].datePlaceOfPurchase?.message}</p>}
                  </td>
                  <td>
                    <input
                      type="number"
                      {...register(`claimItems.${index}.pricePaid`, { valueAsNumber: true })}
                      className={errors.claimItems?.[index]?.pricePaid ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.pricePaid && <p className={styles.errorSmall}>{errors.claimItems[index].pricePaid?.message}</p>}
                  </td>
                  <td>
                    <input
                      type="number"
                      {...register(`claimItems.${index}.valueBeforeLoss`, { valueAsNumber: true })}
                      className={errors.claimItems?.[index]?.valueBeforeLoss ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.valueBeforeLoss && <p className={styles.errorSmall}>{errors.claimItems[index].valueBeforeLoss?.message}</p>}
                  </td>
                  <td>
                    <input
                      type="number"
                      {...register(`claimItems.${index}.amountClaimedItem`, { valueAsNumber: true })}
                      className={errors.claimItems?.[index]?.amountClaimedItem ? styles.inputError : ''}
                    />
                    {errors.claimItems?.[index]?.amountClaimedItem && <p className={styles.errorSmall}>{errors.claimItems[index].amountClaimedItem?.message}</p>}
                  </td>
                  <td>
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(index)} className={styles.removeButton}>
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={() => append({ quantity: 1, description: '', datePlaceOfPurchase: '', pricePaid: 0, valueBeforeLoss: 0, amountClaimedItem: 0 })} className={styles.addButton}>
            Add Claim Item
          </button>
          {errors.claimItems?.message && <p className={styles.error}>{errors.claimItems.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className={styles.submitButton}>
          {isSubmitting ? 'Submitting...' : 'Submit Claim'}
        </button>
      </form>
    </div>
  );
};

export default MarineClaimForm;