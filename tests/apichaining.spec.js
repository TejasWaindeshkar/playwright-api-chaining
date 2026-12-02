const { test, expect } = require('@playwright/test');

test('create, retrieve, update, and delete an object through API chaining', async ({ request }) => {
  const baseUrl = 'https://api.restful-api.dev/objects';
  const objectPayload = {
    name: 'Apple MacBook Pro 16',
    data: {
      year: 2024,
      price: 2499.99,
      'CPU model': 'M3 Max',
      'Hard disk size': '1 TB',
    },
  };
  const updatedName = 'Apple MacBook Pro 16 (Updated)';

  const createResponse = await request.post(baseUrl, { data: objectPayload });
  expect(createResponse.status()).toBe(200);
  const createdObject = await createResponse.json();
  expect(createdObject.id).toBeTruthy();
  const { id } = createdObject;

  const getResponse = await request.get(`${baseUrl}/${id}`);
  expect(getResponse.status()).toBe(200);
  const retrievedObject = await getResponse.json();
  expect(retrievedObject.id).toBe(id);
  expect(retrievedObject.name).toBe(objectPayload.name);
  expect(retrievedObject.data).toEqual(objectPayload.data);

  const patchResponse = await request.patch(`${baseUrl}/${id}`, {
    data: { name: updatedName },
  });
  expect(patchResponse.status()).toBe(200);
  const updatedObject = await patchResponse.json();
  expect(updatedObject.name).toBe(updatedName);
  expect(updatedObject.updatedAt).toBeTruthy();

  const deleteResponse = await request.delete(`${baseUrl}/${id}`);
  expect(deleteResponse.status()).toBe(200);
  const deletedObject = await deleteResponse.json();
  expect(deletedObject.message).toContain(id);
  expect(deletedObject.message).toMatch(/deleted/i);

  const missingResponse = await request.get(`${baseUrl}/${id}`);
  expect(missingResponse.status()).toBe(404);
  const missingObject = await missingResponse.json();
  expect(missingObject.error).toContain(id);
  expect(missingObject.error).toMatch(/not found/i);
});
