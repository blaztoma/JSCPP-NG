#include <algorithm>
#include <iostream>
#include <string>

using namespace std;

int main() {
    int start = -3;
    int ilgis = string("labas").size();
    int indeksas = start;
    if (indeksas < 0) indeksas += (int) (string("labas").size());
    indeksas = clamp<int>(indeksas, 0, (int) (string("labas").size()));
    int indeksas_2 = ilgis;
    if (indeksas_2 < 0) indeksas_2 += (int) (string("labas").size());
    indeksas_2 = clamp<int>(indeksas_2, 0, (int) (string("labas").size()));
    cout << string("labas").substr(indeksas, max<int>(0, indeksas_2 - indeksas)) << "\n";
    return 0;
}
