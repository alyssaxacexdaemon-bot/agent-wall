// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @notice Test-only stand-in for the SPACE ID Agent ID registry.
/// Mimics the two functions AgentWall uses: balanceOf and handleOf.
/// Real registry: 0x60b9262456de011f7d15a54cdd8c48baaa8b022f on BNB Chain.
contract MockAgentID {
    mapping(address => string) private _handle;
    mapping(address => uint256) private _balance;

    function mint(address to, string calldata handle) external {
        require(_balance[to] == 0, "already has an Agent ID");
        _balance[to] = 1;
        _handle[to] = handle;
    }

    function balanceOf(address owner) external view returns (uint256) {
        return _balance[owner];
    }

    function handleOf(address owner) external view returns (string memory) {
        return _handle[owner];
    }
}
