import { Share } from 'react-native';

export class InviteService {
  static generateInviteCode(groupId: string): string {
    const cleanId = groupId.replace('grp_', '').slice(0, 6).toUpperCase();
    return `FS-${cleanId}`;
  }

  static getInviteLink(groupId: string): string {
    const code = this.generateInviteCode(groupId);
    return `https://freesplit.app/join/${code}`;
  }

  static async shareInvite(groupName: string, groupId: string): Promise<boolean> {
    const inviteLink = this.getInviteLink(groupId);
    const inviteCode = this.generateInviteCode(groupId);

    try {
      const result = await Share.share({
        title: `Join ${groupName} on FreeSplit`,
        message: `Join our group "${groupName}" on FreeSplit to split shared expenses seamlessly.\n\nInvite Code: ${inviteCode}\nLink: ${inviteLink}`,
      });

      return result.action === Share.sharedAction;
    } catch (error) {
      console.warn('[InviteService] Share cancelled or failed:', error);
      return false;
    }
  }
}
