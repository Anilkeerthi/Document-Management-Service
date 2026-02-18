const cds = require('@sap/cds');
const querystring = require('querystring');
const FormData = require('form-data');
const stream = require('stream');

module.exports = async (srv) => {
    // Connect to the DMS destination
    const dms = await cds.connect.to('dms');
         
        // < ---------   Create the Folder in the DMS   ---------- > 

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
  

     // < ---------   Uploading the file in  the Folder   ---------- > 

   srv.on('createDocument', async (req) => {
    const repoId = '0648bb78-88ca-4e7d-a999-087eecf8fbe4';
    const { folderName, fileName, fileContent } = req.data;
    
    // 1. Target the root. We will specify the folder inside the form.
    const uploadPath = `/browser/${repoId}/root/${folderName}`;

    const form = new FormData();
    form.append('cmisaction', 'createDocument');
    form.append('propertyId[0]', 'cmis:objectTypeId');
    form.append('propertyValue[0]', 'cmis:document');
    form.append('propertyId[1]', 'cmis:name');
    form.append('propertyValue[1]', fileName);
    form.append('succinct', 'true');
    form.append('filename', 'sap.jpg');
    form.append('includeAllowableActions', 'true');
    
    // Tell DMS to put it in the specific folder
    // Note: folderName here should be the name of the folder created in 'folderCreation'
    //form.append('relativeToPath', `/${folderName}`); 

    const buffer = Buffer.from(fileContent, 'base64');

    // Use 'content' as the key - this is mandatory for CMIS
    form.append('content', buffer, {
        filename: fileName,
        contentType: req.data.mediaType || 'application/octet-stream'
    });

    try {
        const response = await dms.send({
            method: 'POST',
            path: uploadPath,
            data: form.getBuffer(), // Send the full buffer instead of the stream object
            headers: {
                ...form.getHeaders(),
                'Accept': 'application/json'
            }
        });

        return JSON.stringify(response);
    } catch (err) {
        // If it's a 404, it means the 'Test2' folder wasn't found at that path
        console.error('Status:', err.status);
        console.error('Body:', err.reason?.response?.data);
        req.error(500, "Upload failed: " + err.message);
    }
});






//  < ---------- Get the Repositories --------- > 

srv.on('getRepositories', async (req) => {
    try {
        const repositories = await dms.get('/browser');
        
        console.log('Repositories found:', repositories);
        return repositories;
    } catch (err) {
        console.error('Error fetching repositories:', err.message);
        req.error(500, err.message);
    }
});

srv.on('getListRootDocuments', async (req) => {
   
    try {
         const repoId = '0648bb78-88ca-4e7d-a999-087eecf8fbe4';
        const rootDocuments = await dms.get(`/browser/${repoId}/root/`);
        
        console.log('List of Root Documents found:', rootDocuments);
        return rootDocuments;
    } catch (err) {
        console.error('Error fetching rootDocuments:', err.message);
        req.error(500, err.message);
    }
});

srv.on('listChildren', async (req) => {
    //const dms = await cds.connect.to('dms');
    
    // Hardcoded Repo ID
    const repoId = '0648bb78-88ca-4e7d-a999-087eecf8fbe4';
    const objectId = '5LaSuUIZ-qTuUlTNes0jeBjh6pgaZY5gYt_ehrrJt80';

    // Constructing the filtered URL
    // filter=cmis:name,cmis:objectId -> returns only name and ID
    // succinct=true -> removes the complex 'value' wrappers
    const url = `/browser/${repoId}/root?objectId=${objectId}&cmisselector=children&filter=cmis:name,cmis:objectId&succinct=true`;

    try {
        const response = await dms.get(url);
        
        // Response contains an 'objects' array
        return JSON.stringify(response);
    } catch (err) {
        console.error('DMS Filter Error:', err.message);
        return req.error(err.status || 500, `Error fetching children: ${err.message}`);
    }
});




}

