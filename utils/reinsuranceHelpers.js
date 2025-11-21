// utils/reinsuranceHelpers.js
export const calculateReinsuranceBreakdown = (data) => {
    const {
        sumInsured,
        retention,
        treatyLimit,
        primaryAmount,
        otherAllocations = []
    } = data;

    const availableForReinsurance = Math.max(0, sumInsured - retention);
    const maxTreatyAmount = Math.min(availableForReinsurance, treatyLimit);
    const otherTotal = otherAllocations.reduce((sum, alloc) => sum + (alloc.amount || 0), 0);
    const totalCeded = primaryAmount + otherTotal;
    const remaining = availableForReinsurance - totalCeded;

    return {
        availableForReinsurance,
        maxTreatyAmount,
        totalCeded,
        remaining,
        isFullyAllocated: Math.abs(remaining) < 0.01,
        isOverAllocated: remaining < -0.01
    };
};

export const getStatusColor = (status) => {
    const colors = {
        draft: 'gray',
        pending_approval: 'yellow',
        approved: 'green',
        rejected: 'red',
        active: 'blue',
        expired: 'gray'
    };
    return colors[status] || 'gray';
};