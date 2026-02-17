const cds = require('@sap/cds');
const querystring = require('querystring');
const FormData = require('form-data');

module.exports = async (srv) => {
    // Connect to the DMS destination
    const dms = await cds.connect.to('dms');

    srv.on('folderCreation', async (req) => {
        const repoId = '0648bb78-88ca-4e7d-a999-087eecf8fbe4';

        const rootPath = `/browser/${repoId}/root`;

        const formData = querystring.stringify({
            cmisaction: 'createFolder',
            'propertyId[0]': 'cmis:objectTypeId',
            'propertyValue[0]': 'cmis:folder',
            'propertyId[1]': 'cmis:name',
            'propertyValue[1]': req.data.folderName,
            succinct: true
        });

        const folderResponse = await dms.post(
            rootPath,
            formData,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );
        return folderResponse;
    });

   

}

