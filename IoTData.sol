// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract IoTData {

    struct SensorData {
        string deviceId;
        string sensorType;
        int256 value;
        uint256 timestamp;
    }

    SensorData[] private records;

    event DataStored(
        string deviceId,
        string sensorType,
        int256 value,
        uint256 timestamp
    );

    function storeData(
        string memory _deviceId,
        string memory _sensorType,
        int256 _value
    ) public {
        records.push(
            SensorData(
                _deviceId,
                _sensorType,
                _value,
                block.timestamp
            )
        );

        emit DataStored(
            _deviceId,
            _sensorType,
            _value,
            block.timestamp
        );
    }

    function getData(uint256 _index)
        public
        view
        returns (
            string memory,
            string memory,
            int256,
            uint256
        )
    {
        SensorData memory data = records[_index];

        return (
            data.deviceId,
            data.sensorType,
            data.value,
            data.timestamp
        );
    }

    function getDataCount() public view returns (uint256) {
        return records.length;
    }
}
