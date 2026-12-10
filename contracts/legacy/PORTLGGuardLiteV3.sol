// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// @title PORTLGGuardLiteV3
/// @notice Original Phase 1 pause/unpause guardrail.
contract PORTLGGuardLiteV3 {
    address public owner;
    bool public paused;
    string public constant BRIDGE_URL = "https://bridge.portaldot.dev/";
    event Paused(address indexed account);
    event Unpaused(address indexed account);
    event ProtectedActionExecuted(address indexed account);
    modifier onlyOwner(){require(msg.sender==owner,"Not contract owner");_;}
    modifier whenNotPaused(){require(!paused,"PORTLG is paused");_;}
    constructor(){owner=msg.sender;paused=false;}
    function pause() external onlyOwner {require(!paused,"Already paused");paused=true;emit Paused(msg.sender);}
    function unpause() external onlyOwner {require(paused,"Not paused");paused=false;emit Unpaused(msg.sender);}
    function protectedAction() external whenNotPaused {emit ProtectedActionExecuted(msg.sender);}
    function transferOwnership(address newOwner) external onlyOwner {require(newOwner!=address(0),"Invalid address");owner=newOwner;}
    function bridgeUrl() external pure returns(string memory){return BRIDGE_URL;}
}