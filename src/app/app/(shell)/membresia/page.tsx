import { requireMemberSession } from '../../../../lib/getCurrentMember';
import { Membership } from '../../../../lib/models';
import PlatformMembershipPanel from '../../../../components/platform/PlatformMembershipPanel';
import { getMonthlyBasePrice } from '../../../../lib/membershipPlans';
import { PlatformUser } from '../../../../lib/platformUsers';
import { getDiscordChangeEligibility } from '../../../../lib/memberDiscordChange';

export default async function MembresiaPage() {
  const { user, access } = await requireMemberSession();
  const fresh = (await PlatformUser.findById(user.id)) ?? user;
  const discordChange = await getDiscordChangeEligibility(fresh);
  const memberships = await Membership.findActive();
  const monthlyBasePrice = getMonthlyBasePrice(memberships);

  return (
    <PlatformMembershipPanel
      role={access.effectiveRole}
      subscriptionActive={access.subscriptionActive}
      subscriptions={access.subscriptions}
      discordChange={discordChange}
      membershipCatalog={memberships.map((m) => ({
        Name: m.Name,
        MonthlyPrice: m.MonthlyPrice,
        Description: m.Description,
      }))}
      monthlyBasePrice={monthlyBasePrice}
    />
  );
}
