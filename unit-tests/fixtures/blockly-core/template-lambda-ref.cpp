#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main(){vector<int> a={2,1};stable_sort(a.begin(),a.end(),[](const int& a,const int& b){return a<b;});cout<<a[0];return 0;}
