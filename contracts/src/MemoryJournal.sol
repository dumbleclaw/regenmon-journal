// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MemoryJournal is ERC721, Ownable {
    uint256 private _nextTokenId;
    uint256 public constant MAX_MEMORIES = 15;

    // tokenId => memoryId
    mapping(uint256 => uint256) public tokenMemory;
    // memoryId => minter => bool
    mapping(uint256 => mapping(address => bool)) public hasMinted;

    string private _baseTokenURI;

    event MemoryMinted(address indexed minter, uint256 indexed tokenId, uint256 indexed memoryId);

    constructor(string memory baseURI) ERC721("MemoryJournal", "MEMJ") Ownable(msg.sender) {
        _baseTokenURI = baseURI;
    }

    function mint(uint256 memoryId) external {
        require(memoryId >= 1 && memoryId <= MAX_MEMORIES, "Invalid memory");
        require(!hasMinted[memoryId][msg.sender], "Already minted");

        uint256 tokenId = _nextTokenId++;
        hasMinted[memoryId][msg.sender] = true;
        tokenMemory[tokenId] = memoryId;

        _safeMint(msg.sender, tokenId);
        emit MemoryMinted(msg.sender, tokenId, memoryId);
    }

    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }

    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }
}
