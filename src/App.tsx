/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import GameMap from './ui/GameMap.tsx';
import CampaignHUD from './ui/HUD/CampaignHUD.tsx';
import SettlementPanel from './ui/panels/SettlementPanel.tsx';
import PartyPanel from './ui/panels/PartyPanel.tsx';
import EncounterPanel from './ui/panels/EncounterPanel.tsx';
import DiplomacyPanel from './ui/panels/DiplomacyPanel.tsx';

export default function App() {
  return (
    <div className="w-full h-screen overflow-hidden relative bg-black">
      <GameMap />
      <CampaignHUD />
      <SettlementPanel />
      <PartyPanel />
      <EncounterPanel />
      <DiplomacyPanel />
    </div>
  );
}
