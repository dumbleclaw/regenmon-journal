// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/MemoryJournal.sol";

contract MemoryJournalTest is Test {
    MemoryJournal journal;
    address alice = address(0xA);
    address bob = address(0xB);

    function setUp() public {
        journal = new MemoryJournal("https://example.com/");
    }

    function testMint() public {
        vm.prank(alice);
        journal.mint(1);
        assertEq(journal.ownerOf(0), alice);
        assertEq(journal.tokenMemory(0), 1);
    }

    function testCannotMintSameMemoryTwice() public {
        vm.startPrank(alice);
        journal.mint(1);
        vm.expectRevert("Already minted");
        journal.mint(1);
        vm.stopPrank();
    }

    function testDifferentUsersCanMintSameMemory() public {
        vm.prank(alice);
        journal.mint(1);
        vm.prank(bob);
        journal.mint(1);
        assertEq(journal.ownerOf(0), alice);
        assertEq(journal.ownerOf(1), bob);
    }

    function testCannotMintInvalidMemory() public {
        vm.prank(alice);
        vm.expectRevert("Invalid memory");
        journal.mint(0);
        vm.expectRevert("Invalid memory");
        journal.mint(16);
    }

    function testTotalSupply() public {
        vm.prank(alice);
        journal.mint(1);
        assertEq(journal.totalSupply(), 1);
    }
}
