import { useRouter } from 'next/router';
import PolicyPurchaseForm from '@components/policies/PolicyPurchaseForm';
import DashboardAgent from '@components/layoutagents';

const AgentPolicyPurchase = () => {
  const router = useRouter();
  const { id } = router.query; // Retrieve the ID from the URL

  return (
    <DashboardAgent>
    <PolicyPurchaseForm
      role="agent"
      initialProductId={id || '2'} // Use query id if available, fallback to '2'
      onPolicyPurchase={(data) => console.log('Agent policy purchased:', data)}
    />
    </DashboardAgent>
  );
};

export default AgentPolicyPurchase;