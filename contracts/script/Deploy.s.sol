// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/MemoryJournal.sol";

contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();
        MemoryJournal journal = new MemoryJournal("https://regenmon-journal.pages.dev/api/metadata/");
        vm.stopBroadcast();
        console.log("MemoryJournal deployed at:", address(journal));
    }
}
